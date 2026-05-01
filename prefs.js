import Gtk from 'gi://Gtk';
import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class OverlayClickPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings('org.gnome.shell.extensions.overlayclick');
        
        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup({
            title: 'Configuración de Navegador',
        });
        page.add(group);

        // -- Opción URL --
        const urlRow = new Adw.EntryRow({
            title: 'URL del Navegador',
            text: settings.get_string('url')
        });

        urlRow.connect('changed', (row) => {
            settings.set_string('url', row.get_text());
        });

        group.add(urlRow);

        // -- Opción Opacidad --
        const opacityRow = new Adw.ActionRow({
            title: 'Opacidad del Navegador',
            subtitle: 'Transparencia de la ventana (0.1 a 1.0)'
        });

        const opacityScale = new Gtk.Scale({
            orientation: Gtk.Orientation.HORIZONTAL,
            adjustment: new Gtk.Adjustment({ 
                lower: 0.1, 
                upper: 1.0, 
                step_increment: 0.1, 
                value: settings.get_double('opacity') 
            }),
            valign: Gtk.Align.CENTER,
            hexpand: true,
            draw_value: true,
            digits: 1
        });
        
        opacityScale.set_size_request(200, -1);

        opacityScale.connect('value-changed', (scale) => {
            settings.set_double('opacity', scale.get_value());
        });

        opacityRow.add_suffix(opacityScale);
        group.add(opacityRow);

        // Shortcut info
        const shortcutRow = new Adw.ActionRow({
            title: 'Atajo de teclado',
            subtitle: 'Super + Alt + O para alternar click-through',
        });
        group.add(shortcutRow);

        window.add(page);
    }
}
