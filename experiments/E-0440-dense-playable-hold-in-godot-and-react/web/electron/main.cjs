// E-0440 web mock: Electron main process.
// Serves dist/ and the shared art over app://, hands the fixture to the page, owns a fixed
// 1280x720 window, and in smoke mode gives the in-page driver Chromium input events
// (webContents.sendInputEvent: they go through Chromium hit testing like real input, but they
// are not X11/OS-level events), stills and the result file.
'use strict';
const { app, BrowserWindow, ipcMain, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const WEB_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(WEB_DIR, 'dist');
const ASSETS_DIR = path.resolve(process.env.HOLD_ASSETS || path.join(WEB_DIR, '..', 'raw', 'assets'));
const FIXTURE = path.resolve(process.env.HOLD_FIXTURE || path.join(WEB_DIR, '..', 'fixture.json'));
const OUT = process.env.HOLD_SMOKE ? path.resolve(process.env.HOLD_SMOKE) : null;
if (OUT) app.commandLine.appendSwitch('force-device-scale-factor', '1');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

function resolveInside(root, rel) {
  const file = path.resolve(root, '.' + path.posix.normalize('/' + decodeURIComponent(rel)));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}

function stillPath(name) {
  const base = OUT.replace(/\.json$/i, '');
  return name ? `${base}.${name}.png` : `${base}.png`;
}

let win = null;
const consoleLines = [];

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 720, useContentSize: true, resizable: false,
    show: false, backgroundColor: '#101416', autoHideMenuBar: true,
    title: 'Ashen Hold (E-0440 React + PixiJS mock)',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, sandbox: true, nodeIntegration: false,
      backgroundThrottling: false, spellcheck: false,
    },
  });
  win.setMenu(null);
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.webContents.on('console-message', (e) => {
    const line = `[renderer ${e.level}] ${e.message}`;
    if (e.level === 'error' || e.level === 'warning') consoleLines.push(line);
    if (e.level === 'error' || process.env.HOLD_VERBOSE) console.log(line);
  });
  win.webContents.on('render-process-gone', (_e, d) => { console.error('renderer gone', d); app.exit(3); });
  win.loadURL('app://bundle/index.html');
}

ipcMain.on('hold:config', (e) => {
  let fixture = null, fixtureError = null;
  try { fixture = JSON.parse(fs.readFileSync(FIXTURE, 'utf8')); } catch (err) { fixtureError = `${FIXTURE}: ${err.message}`; }
  e.returnValue = {
    smoke: !!OUT, outPath: OUT, fixture, fixtureError, assetsBase: 'app://assets/',
    versions: { electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node },
  };
});

const wc = () => win.webContents;
ipcMain.handle('hold:move', (_e, x, y) => { wc().sendInputEvent({ type: 'mouseMove', x: Math.round(x), y: Math.round(y) }); return true; });
ipcMain.handle('hold:click', (_e, x, y) => {
  const p = { x: Math.round(x), y: Math.round(y) };
  wc().sendInputEvent({ type: 'mouseMove', ...p });
  wc().sendInputEvent({ type: 'mouseDown', ...p, button: 'left', clickCount: 1 });
  wc().sendInputEvent({ type: 'mouseUp', ...p, button: 'left', clickCount: 1 });
  return true;
});
ipcMain.handle('hold:wheel', (_e, x, y, dy) => {
  wc().sendInputEvent({ type: 'mouseWheel', x: Math.round(x), y: Math.round(y), deltaX: 0, deltaY: -dy, canScroll: true });
  return true;
});
ipcMain.handle('hold:key', (_e, keyCode, modifiers) => {
  if (!wc().isFocused()) wc().focus();
  const mods = Array.isArray(modifiers) ? modifiers : [];
  wc().sendInputEvent({ type: 'keyDown', keyCode, modifiers: mods });
  const ch = keyCode.length === 1 ? keyCode : keyCode === 'Return' ? '\r' : keyCode === 'Space' ? ' ' : null;
  if (ch) wc().sendInputEvent({ type: 'char', keyCode: ch, modifiers: mods });
  wc().sendInputEvent({ type: 'keyUp', keyCode, modifiers: mods });
  return true;
});
ipcMain.handle('hold:capture', async (_e, name) => {
  const safe = String(name || '').replace(/[^a-z0-9-]/gi, '');
  const image = await wc().capturePage();
  const file = stillPath(safe);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, image.toPNG());
  const s = image.getSize();
  return { file, width: s.width, height: s.height };
});
ipcMain.handle('hold:writeResult', (_e, json) => {
  if (!OUT) return null;
  const data = JSON.parse(json);
  data.rendererConsole = consoleLines.slice(0, 50);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2));
  return OUT;
});
ipcMain.handle('hold:quit', (_e, code) => { setTimeout(() => app.exit(code | 0), 50); });

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    const url = new URL(request.url);
    const root = url.host === 'bundle' ? DIST_DIR : url.host === 'assets' ? ASSETS_DIR : null;
    const file = root && resolveInside(root, url.pathname);
    if (!file || !fs.existsSync(file)) return new Response('not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});

app.on('window-all-closed', () => app.quit());

if (OUT) setTimeout(() => { console.error('smoke timeout'); app.exit(4); }, 120000).unref();
