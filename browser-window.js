#!/usr/bin/env -S gjs -m
import Gtk from 'gi://Gtk?version=3.0';
import WebKit2 from 'gi://WebKit2?version=4.1';
import GLib from 'gi://GLib';
import GLibUnix from 'gi://GLibUnix';
import Gio from 'gi://Gio';
import Cairo from 'gi://cairo';

const url = ARGV[0] || 'https://www.google.com';
const schemaDir = ARGV[1] || '';

Gtk.init(null);

let window = new Gtk.Window({
    type: Gtk.WindowType.TOPLEVEL,
    title: 'OverlayClickBrowser',
});

let header = new Gtk.HeaderBar();
header.set_show_close_button(true);
window.set_titlebar(header);

window.set_default_size(800, 600);

// CSS para Header ultra compacto, fondo negro (sin gradientes de sistema) y bordes
let cssProvider = new Gtk.CssProvider();
cssProvider.load_from_data(`
    headerbar { 
        min-height: 16px; 
        padding: 0px 4px; 
        margin: 0px; 
        background-image: none; 
        background-color: black;
        border: none;
    }
    headerbar box {
        margin: 0px;
        padding: 0px;
        background-color: transparent;
    }
    headerbar label.title { 
        font-size: 10px; 
        color: white;
        padding: 0px 4px; 
        margin: 0px; 
        background-color: transparent;
    }
    headerbar button { 
        min-height: 14px; 
        min-width: 14px; 
        padding: 0px 2px; 
        margin: 0px; 
        background-image: none;
    }
    window.fondo headerbar { border-bottom: 2px solid red; }
    window.fondo { border: 2px solid red; }
    window.interactivo headerbar { border-bottom: 2px solid #00ff00; }
    window.interactivo { border: 2px solid #00ff00; }
`);
Gtk.StyleContext.add_provider_for_screen(
    window.get_screen(), 
    cssProvider, 
    Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION
);

function updateVisuals(isInteractive) {
    let ctx = window.get_style_context();
    if (isInteractive) {
        ctx.remove_class('fondo');
        ctx.add_class('interactivo');
        window.set_title('Overlay Click - Verde (Interactivo)');
    } else {
        ctx.remove_class('interactivo');
        ctx.add_class('fondo');
        window.set_title('Overlay Click - Rojo (Fondo)');
    }
}

// GSettings para opacidad en tiempo real
if (schemaDir) {
    let schemaSource = Gio.SettingsSchemaSource.new_from_directory(schemaDir, Gio.SettingsSchemaSource.get_default(), false);
    let schema = schemaSource.lookup('org.gnome.shell.extensions.overlayclick', true);
    if (schema) {
        let settings = new Gio.Settings({ settings_schema: schema });
        window.set_opacity(settings.get_double('opacity'));
        settings.connect('changed::opacity', () => {
            window.set_opacity(settings.get_double('opacity'));
        });
    }
}

let webSettings = new WebKit2.Settings();
webSettings.set_user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36");

let webView = new WebKit2.WebView({ settings: webSettings });
webView.load_uri(url);
window.add(webView);

window.show_all();
updateVisuals(false);

// Configurar click-through persistente (En GTK3 sí funciona permanentemente)
function setClickThrough(enabled) {
    if (enabled) {
        let region = new Cairo.Region(); // Vacío = clicks pasan a través
        window.input_shape_combine_region(region);
        updateVisuals(false);
    } else {
        window.input_shape_combine_region(null); // Atrapa clicks
        updateVisuals(true);
    }
}

// Inicial
GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => {
    setClickThrough(true);
    return false;
});

// Señales
GLibUnix.signal_add(GLib.PRIORITY_DEFAULT, 10, () => {
    setClickThrough(true);
    return true;
});

GLibUnix.signal_add(GLib.PRIORITY_DEFAULT, 12, () => {
    setClickThrough(false);
    return true;
});

Gtk.main();
