import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

export default class OverlayClickExtension extends Extension {
    enable() {
        this._settings = this.getSettings('org.gnome.shell.extensions.overlayclick');
        this._mode = 0; // 0 = click-through, 1 = interactivo

        this._spawnBrowserWindow();

        Main.wm.addKeybinding(
            'toggle-shortcut',
            this._settings,
            Meta.KeyBindingFlags.NONE,
            Shell.ActionMode.ALL,
            () => this._toggleReactive()
        );

        this._settings.connect('changed::url', () => {
            this._respawnBrowserWindow();
        });

        // Asegurar que la ventana aparezca en todos los escritorios
        this._wsId = global.workspace_manager.connect('workspace-switched', () => {
            this._applyWindowHacks();
        });
    }

    _spawnBrowserWindow() {
        if (this._browserProcess) {
            this._browserProcess.force_exit();
            this._browserProcess = null;
        }

        let url = this._settings.get_string('url');
        let scriptPath = this.dir.get_child('browser-window.js').get_path();
        let schemaDir = this.dir.get_child('schemas').get_path();

        try {
            this._browserProcess = new Gio.Subprocess({
                argv: ['gjs', '-m', scriptPath, url, schemaDir],
                flags: Gio.SubprocessFlags.NONE
            });
            this._browserProcess.init(null);
            
            // Timer persistente para garantizar que la ventana siempre esté arriba y en el escritorio actual
            if (this._positionTimer) {
                GLib.source_remove(this._positionTimer);
            }
            this._positionTimer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
                this._applyWindowHacks();
                return GLib.SOURCE_CONTINUE; // Ejecutar para siempre mientras la extensión viva
            });
            
        } catch (e) {
            console.error('Error spawning browser: ', e);
        }
    }

    _respawnBrowserWindow() {
        this._spawnBrowserWindow();
    }

    _applyWindowHacks() {
        let windowActors = global.get_window_actors();
        let target = windowActors.find(a => {
            let win = a.meta_window;
            return win && win.get_title() && win.get_title().startsWith('Overlay Click');
        });
        
        if (target) {
            let currentWs = global.workspace_manager.get_active_workspace();
            target.meta_window.change_workspace(currentWs);
            target.meta_window.stick();
            target.meta_window.make_above();
            return true;
        }
        return false;
    }

    _toggleReactive() {
        this._mode = (this._mode === 0) ? 1 : 0;

        let windowActors = global.get_window_actors();
        let target = windowActors.find(a => {
            let win = a.meta_window;
            return win && win.get_title() && win.get_title().startsWith('Overlay Click');
        });

        if (this._mode === 0) {
            // Fondo
            if (this._browserProcess) this._browserProcess.send_signal(10);
        } else {
            // Interactivo
            if (this._browserProcess) this._browserProcess.send_signal(12);
            if (target) {
                target.meta_window.activate(global.get_current_time());
            }
        }
    }

    disable() {
        Main.wm.removeKeybinding('toggle-shortcut');
        if (this._wsId) {
            global.workspace_manager.disconnect(this._wsId);
            this._wsId = null;
        }
        if (this._positionTimer) {
            GLib.source_remove(this._positionTimer);
            this._positionTimer = null;
        }
        if (this._browserProcess) {
            this._browserProcess.force_exit();
            this._browserProcess = null;
        }
        this._settings = null;
    }
}
