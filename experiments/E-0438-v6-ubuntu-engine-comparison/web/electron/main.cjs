// E-0438 web trial: Electron main process.
// Serves the bundled app and the trial art over a privileged app:// scheme,
// owns the window (1280x720 content, vsync left at Chromium's default),
// and gives the trial driver real input events, stills and the result file.
'use strict';
const { app, BrowserWindow, ipcMain, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const WEB_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(WEB_DIR, 'dist');
const ASSETS_DIR = path.resolve(process.env.TRIAL_ASSETS || path.join(WEB_DIR, '..', 'raw', 'assets'));
const OUT = process.env.TRIAL_OUT ? path.resolve(process.env.TRIAL_OUT) : null;
// Keep the physical desktop window equal to the Godot trial on fractional-scale desktops.
if (OUT) app.commandLine.appendSwitch('force-device-scale-factor', '1');
const QUALITY = ['low', 'medium', 'high'].includes(process.env.TRIAL_QUALITY) ? process.env.TRIAL_QUALITY : (OUT ? 'high' : 'medium');
const HD = process.env.TRIAL_HD === '1';
const FULLSCREEN = HD || process.env.TRIAL_FULLSCREEN === '1';

// Stills sit next to the result file: /x/result.json -> /x/result.fire-axe.png
function stillPath(name) {
  if (!OUT) return path.join(WEB_DIR, `still.${name}.png`);
  const base = OUT.replace(/\.json$/i, '');
  return `${base}.${name}.png`;
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

function resolveInside(root, rel) {
  const file = path.resolve(root, '.' + path.posix.normalize('/' + decodeURIComponent(rel)));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: HD ? 1920 : 1280,
    height: HD ? 1080 : 720,
    useContentSize: true,
    resizable: false,
    fullscreenable: true,
    fullscreen: FULLSCREEN,
    show: false,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    title: 'E-0438 Electron + PixiJS trial',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });
  win.setMenu(null);
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.webContents.on('console-message', (e) => {
    if (e.level === 'error' || e.level === 'warning' || process.env.TRIAL_VERBOSE) console.log(`[renderer] ${e.message}`);
  });
  win.webContents.on('render-process-gone', (_e, d) => { console.error('renderer gone', d); app.exit(3); });
  win.loadURL('app://bundle/index.html');
}

ipcMain.on('trial:config', (e) => {
  e.returnValue = {
    mode: OUT ? 'trial' : 'interactive',
    quality: QUALITY,
    renderScale: HD ? 1.5 : 1,
    outPath: OUT,
    stillsBase: OUT ? OUT.replace(/\.json$/i, '') : null,
    input: process.env.TRIAL_INPUT === 'keyboard' ? 'keyboard' : 'mouse',
    assetsBase: 'app://assets/',
    versions: { electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node },
    platform: `${process.platform} ${process.arch}`,
    commandLine: process.argv.slice(1).filter((a) => a.startsWith('--')),
  };
});

ipcMain.handle('trial:gpu', async () => {
  const info = await app.getGPUInfo('complete').catch((err) => ({ error: String(err) }));
  const aux = info.auxAttributes || {};
  return {
    gpuDevice: info.gpuDevice,
    glRenderer: aux.glRenderer,
    glVendor: aux.glVendor,
    glVersion: aux.glVersion,
    glImplementationParts: aux.glImplementationParts,
    displayType: aux.displayType,
    driverVendor: (info.gpuDevice || []).find((d) => d.active)?.driverVendor,
    driverVersion: (info.gpuDevice || []).find((d) => d.active)?.driverVersion,
    featureStatus: app.getGPUFeatureStatus(),
  };
});

ipcMain.handle('trial:fullscreen', (_e, on) => {
  if (!win) return false;
  win.setFullScreen(typeof on === 'boolean' ? on : !win.isFullScreen());
  return win.isFullScreen();
});

ipcMain.handle('trial:windowState', () => {
  if (!win) return null;
  const [cw, ch] = win.getContentSize();
  return { contentWidth: cw, contentHeight: ch, fullscreen: win.isFullScreen() };
});

// Real input through Chromium's input pipeline (not DOM .click()).
ipcMain.handle('trial:click', async (_e, x, y) => {
  const wc = win.webContents;
  const p = { x: Math.round(x), y: Math.round(y) };
  wc.sendInputEvent({ type: 'mouseMove', ...p });
  wc.sendInputEvent({ type: 'mouseDown', ...p, button: 'left', clickCount: 1 });
  wc.sendInputEvent({ type: 'mouseUp', ...p, button: 'left', clickCount: 1 });
  return true;
});

ipcMain.handle('trial:key', async (_e, keyCode) => {
  const wc = win.webContents;
  if (!wc.isFocused()) wc.focus(); // keyboard events need a focused page (no WM on Xvfb)
  wc.sendInputEvent({ type: 'keyDown', keyCode });
  // A real key press also produces a char event (buttons activate on it).
  const ch = keyCode.length === 1 ? keyCode : keyCode === 'Return' ? '\r' : keyCode === 'Space' ? ' ' : null;
  if (ch) wc.sendInputEvent({ type: 'char', keyCode: ch });
  wc.sendInputEvent({ type: 'keyUp', keyCode });
  return true;
});

ipcMain.handle('trial:capture', async (_e, name) => {
  const safe = String(name).replace(/[^a-z0-9-]/gi, '');
  const image = await win.webContents.capturePage();
  const file = stillPath(safe);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, image.toPNG());
  const s = image.getSize();
  return { file, width: s.width, height: s.height };
});

ipcMain.handle('trial:writeResult', async (_e, json) => {
  if (!OUT) return null;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, json);
  return OUT;
});

ipcMain.handle('trial:quit', (_e, code) => { setTimeout(() => app.exit(code | 0), 50); });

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

if (OUT) {
  // Safety net: a stuck trial must not hold the GPU forever.
  setTimeout(() => { console.error('trial timeout'); app.exit(4); }, 180000).unref();
}
