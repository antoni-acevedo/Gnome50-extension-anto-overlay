import Gtk from 'gi://Gtk';
import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class OverlayClickPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup({
            title: 'Gestión de Múltiples Ventanas',
            description: 'Las opciones de URL, Opacidad y visibilidad de cada ventana se controlan ahora directamente desde el nuevo ícono en la barra superior (Top Bar) de GNOME.'
        });
        page.add(group);

        const shortcutGroup = new Adw.PreferencesGroup({
            title: 'Atajos',
        });

        // Shortcut info
        const shortcutRow = new Adw.ActionRow({
            title: 'Atajo Global',
            subtitle: 'Super + Alt + O para alternar todas las ventanas entre modo Rojo (Fondo) y Verde (Interactivo)',
        });
        shortcutGroup.add(shortcutRow);

        page.add(shortcutGroup);
        window.add(page);
    }
}
