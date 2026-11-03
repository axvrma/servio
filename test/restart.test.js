const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');

// Exercise the main process through its IPC and menu entry points without
// opening Electron windows or starting commands on the developer's machine.
const createApp = ({ settings, autoRestart = false } = {}) => {
    const files = new Map([
        ['/user-data/servio-config.json', JSON.stringify([
            { alias: 'server', folder: '/project', command: 'npm run dev', autoRestart }
        ])]
    ]);
    if (settings) files.set('/user-data/servio-settings.json', JSON.stringify(settings));
    const handlers = new Map();
    const children = [];
    const events = [];
    const timers = new Map();
    let now = 0;
    let nextTimer = 1;
    let menu;
    const app = new EventEmitter();
    app.getPath = () => '/user-data';
    app.setLoginItemSettings = () => {};
    app.dock = { show() {}, hide() {}, setIcon() {} };
    class Window extends EventEmitter {
        constructor() {
            super();
            this.webContents = new EventEmitter();
            this.webContents.setWindowOpenHandler = () => {};
            this.webContents.send = (channel, ...args) => events.push({ channel, args });
        }
        loadFile() {}
        isDestroyed() { return false; }
        isMinimized() { return false; }
        show() {}
        focus() {}
    }
    class Tray extends EventEmitter {
        setToolTip() {}
        setContextMenu(value) { menu = value; }
    }
    const electron = {
        app, BrowserWindow: Window, Tray,
        Menu: { buildFromTemplate: template => template },
        Notification: { isSupported: () => false },
        nativeImage: { createFromPath: () => ({ isEmpty: () => true }) },
        ipcMain: { handle: (name, handler) => handlers.set(name, handler), on() {} }
    };
    const childProcess = {
        exec: (command, callback) => callback?.(new Error('No descendants')),
        spawn: (command, args, options) => {
            const child = new EventEmitter();
            child.stdout = new EventEmitter();
            child.stderr = new EventEmitter();
            child.pid = 100 + children.length;
            child.command = command;
            child.options = options;
            children.push(child);
            return child;
        }
    };
    const context = vm.createContext({
        require: name => {
            if (name === 'electron') return electron;
            if (name === 'child_process') return childProcess;
            if (name === 'fs') return {
                existsSync: name => files.has(name),
                readFileSync: name => {
                    if (!files.has(name)) throw new Error('File not found');
                    return files.get(name);
                },
                writeFileSync: (name, value) => files.set(name, value)
            };
            return require(name);
        },
        __dirname: path.resolve(__dirname, '../src/main'),
        console,
        process: { platform: 'darwin', on() {}, kill() {} },
        Date: class extends Date { static now() { return now; } },
        setTimeout: (callback, delay) => {
            const id = nextTimer++;
            timers.set(id, { callback, at: now + delay });
            return id;
        },
        clearTimeout: id => timers.delete(id)
    });
    vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../src/main/main.js'), 'utf8'), context);
    app.emit('ready');
    const invoke = (name, ...args) => handlers.get(name)({}, ...args);
    const tick = milliseconds => {
        const target = now + milliseconds;
        while (true) {
            const next = [...timers].filter(([, timer]) => timer.at <= target)
                .sort((a, b) => a[1].at - b[1].at)[0];
            if (!next) break;
            const [id, timer] = next;
            timers.delete(id);
            now = timer.at;
            timer.callback();
        }
        now = target;
    };
    return {
        invoke, children, events, files, tick, app,
        menu: () => menu,
        state: () => invoke('getProcessStates').server,
        start: () => invoke('startProcess', 'server', '/project', 'npm run dev'),
        exit: (code = null, signal = 'SIGTERM') => children.at(-1).emit('close', code, signal)
    };
};

test('restart waits for process exit and then the default five seconds', () => {
    const app = createApp();
    app.start();
    assert.equal(app.invoke('restartProcess', 'server').success, true);
    assert.equal(app.state().status, 'stopping');
    app.tick(10000);
    assert.equal(app.children.length, 1);
    app.exit();
    assert.equal(app.state().status, 'restarting');
    app.tick(4999);
    assert.equal(app.children.length, 1);
    app.tick(1);
    assert.equal(app.children.length, 2);
    assert.equal(app.children[1].command, 'npm run dev');
    assert.equal(app.children[1].options.cwd, '/project');
    assert.equal(app.state().status, 'running');
});

test('delay settings persist, validate input, and apply to restarts', () => {
    const app = createApp();
    assert.equal(app.invoke('getAppSettings').restartDelaySeconds, 5);
    for (const value of [-1, 1.5, '5', null, 3601, NaN, Infinity]) {
        assert.equal(app.invoke('saveAppSettings', { restartDelaySeconds: value }).success, false);
    }
    assert.equal(app.invoke('saveAppSettings', { restartDelaySeconds: 8 }).success, true);
    assert.equal(JSON.parse(app.files.get('/user-data/servio-settings.json')).restartDelaySeconds, 8);
    assert.equal(createApp({ settings: { restartDelaySeconds: 8 } }).invoke('getAppSettings').restartDelaySeconds, 8);
    app.start();
    app.invoke('restartProcess', 'server');
    app.exit();
    app.tick(7999);
    assert.equal(app.children.length, 1);
    app.tick(1);
    assert.equal(app.children.length, 2);
});

test('zero delay still waits for the command to exit', () => {
    const app = createApp({ settings: { restartDelaySeconds: 0 } });
    app.start();
    app.invoke('restartProcess', 'server');
    app.tick(0);
    assert.equal(app.children.length, 1);
    app.exit();
    app.tick(0);
    assert.equal(app.children.length, 2);
});

test('duplicate restart requests cannot launch duplicate processes', () => {
    const app = createApp();
    app.start();
    app.invoke('restartProcess', 'server');
    assert.equal(app.invoke('restartProcess', 'server').success, false);
    assert.equal(app.start().success, false);
    app.exit();
    assert.equal(app.invoke('restartProcess', 'server').success, false);
    app.tick(5000);
    assert.equal(app.children.length, 2);
});

test('Stop cancels a restart both during shutdown and during the delay', () => {
    for (const duringDelay of [false, true]) {
        const app = createApp({ autoRestart: true });
        app.start();
        app.invoke('restartProcess', 'server');
        if (duringDelay) app.exit();
        assert.equal(app.invoke('stopProcess', 'server').success, true);
        if (!duringDelay) app.exit();
        app.tick(10000);
        assert.equal(app.children.length, 1);
        assert.equal(app.state().status, 'stopped');
    }
});

test('deletion and quitting cancel pending restarts', () => {
    for (const action of ['delete', 'quit']) {
        for (const duringDelay of [false, true]) {
            const app = createApp();
            app.start();
            app.invoke('restartProcess', 'server');
            if (duringDelay) app.exit();
            if (action === 'delete') app.invoke('deleteConfig', 'server');
            else app.app.emit('before-quit');
            if (!duringDelay) app.exit();
            app.tick(10000);
            assert.equal(app.children.length, 1);
        }
    }
});

test('plain Stop does not restart a command with auto-restart enabled', () => {
    const app = createApp({ autoRestart: true });
    assert.equal(app.invoke('restartProcess', 'server').success, false);
    app.start();
    app.invoke('stopProcess', 'server');
    app.exit();
    app.tick(10000);
    assert.equal(app.children.length, 1);
    assert.equal(app.state().status, 'stopped');
});

test('automatic restarts use the delay and stop after five attempts', () => {
    const app = createApp({ autoRestart: true, settings: { restartDelaySeconds: 1 } });
    app.start();
    for (let attempt = 1; attempt <= 5; attempt++) {
        app.exit(1, null);
        assert.equal(app.state().status, 'restarting');
        app.tick(999);
        assert.equal(app.children.length, attempt);
        app.tick(1);
        assert.equal(app.children.length, attempt + 1);
    }
    app.exit(1, null);
    app.tick(1000);
    assert.equal(app.children.length, 6);
    assert.equal(app.state().status, 'error');
    assert.equal(app.events.filter(event => event.channel === 'process-stopped').at(-1).args[1].willRestart, false);
});

test('tray Restart uses the same lifecycle and Stop All cancels pending restarts', () => {
    const app = createApp();
    app.start();
    const processMenu = app.menu().find(item => item.label?.startsWith('server'));
    const restart = processMenu.submenu.find(item => item.label === 'Restart');
    assert.equal(restart.enabled, true);
    restart.click();
    app.exit();
    const waitingMenu = app.menu().find(item => item.label?.startsWith('server'));
    assert.equal(waitingMenu.submenu[0].label, 'Cancel Restart');
    assert.equal(waitingMenu.submenu.find(item => item.label === 'Restart').enabled, false);
    app.menu().find(item => item.label === 'Stop All').click();
    app.tick(10000);
    assert.equal(app.children.length, 1);
    assert.equal(app.state().status, 'stopped');
});

test('configuration rename replaces the original instead of duplicating it', () => {
    const app = createApp();
    const result = app.invoke('saveProcessConfig', { originalAlias: 'server', alias: 'API Server', folder: '/project', command: 'npm start', autoRestart: true });
    assert.equal(result.success, true);
    const saved = JSON.parse(app.files.get('/user-data/servio-config.json'));
    assert.equal(saved.length, 1);
    assert.equal(saved[0].alias, 'API Server');
    assert.equal(saved[0].autoRestart, true);
    assert.equal(app.events.some(event => event.channel === 'load-config'), true);
});

test('configuration edits reject duplicates, empty fields, missing originals and reserved names', () => {
    const app = createApp();
    for (const input of [
        { alias: 'SERVER', folder: '/project', command: 'node server.js' },
        { alias: '', folder: '/project', command: 'node server.js' },
        { alias: 'new', folder: ' ', command: 'node server.js' },
        { alias: 'new', folder: '/project', command: '' },
        { originalAlias: 'deleted', alias: 'new', folder: '/project', command: 'node server.js' },
        { alias: '__proto__', folder: '/project', command: 'node server.js' },
        null,
    ]) assert.equal(app.invoke('saveProcessConfig', input).success, false);
    assert.equal(app.invoke('getConfigs').length, 1);
});

test('configuration edits are rejected for running, stopping and restart-pending processes', () => {
    const app = createApp();
    const edited = { originalAlias: 'server', alias: 'renamed', folder: '/project', command: 'npm start' };
    app.start();
    assert.equal(app.invoke('saveProcessConfig', edited).success, false);
    app.invoke('restartProcess', 'server');
    assert.equal(app.invoke('saveProcessConfig', edited).success, false);
    app.exit();
    assert.equal(app.invoke('saveProcessConfig', edited).success, false);
    app.invoke('stopProcess', 'server');
    assert.equal(app.invoke('saveProcessConfig', edited).success, true);
});

test('auto-restart can be toggled without rewriting a running command', () => {
    const app = createApp();
    app.start();
    assert.equal(app.invoke('setProcessAutoRestart', 'server', true).success, true);
    assert.equal(app.invoke('setProcessAutoRestart', 'server', 'true').success, false);
    assert.equal(app.invoke('setProcessAutoRestart', 'missing', true).success, false);
    app.exit(1, null);
    assert.equal(app.state().status, 'restarting');
    assert.equal(app.children.length, 1);
});

test('log entries have stable unique IDs even for identical timestamped text', () => {
    const app = createApp();
    app.start();
    app.children[0].stdout.emit('data', 'same line\nsame line\n');
    const lines = app.invoke('getProcessOutput', 'server');
    assert.equal(new Set(lines.map(line => line.id)).size, lines.length);
    const repeated = lines.filter(line => line.text === 'same line');
    assert.equal(repeated.length, 2);
    assert.notEqual(repeated[0].id, repeated[1].id);
});

test('restart metadata carries the real scheduled deadline', () => {
    const app = createApp({ settings: { restartDelaySeconds: 8 } });
    app.start();
    app.invoke('restartProcess', 'server');
    app.exit();
    assert.equal(app.state().restartAt, 8000);
    app.tick(8000);
    assert.equal(app.state().status, 'running');
});

test('external navigation rejects non-project and executable destinations', async () => {
    const app = createApp();
    for (const url of ['javascript:alert(1)', 'file:///etc/passwd', 'https://github.com/another/repo', 'https://github.com/axvrma/servio-malicious', 'https://github.com/axvrma/servio/../../another/repo', null]) {
        assert.equal((await app.invoke('openExternal', url)).success, false);
    }
});
