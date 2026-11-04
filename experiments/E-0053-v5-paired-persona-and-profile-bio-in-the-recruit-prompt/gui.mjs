// Like v5/test/gui/week.mjs: port 5199, block /ai/, and force the browser AI preference off.
import assert from 'node:assert/strict';
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raw = fileURLToPath(new URL('./raw/', import.meta.url)), samples = fileURLToPath(new URL('./samples/', import.meta.url));
mkdirSync(raw, { recursive: true }); mkdirSync(samples, { recursive: true });
const save = JSON.parse(readFileSync(join(raw, 'profile-save.json'), 'utf8')), merc = save.roster.mercs[0];
const cliSave = join(raw, 'cli-save.json'); writeFileSync(cliSave, JSON.stringify(save));
const cli = execFileSync('npm', ['run', '-s', 'cli', '--', 'do', 'm1', '--save', cliSave, '--ai', 'off'], {
  cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
});
assert(cli.indexOf(`Persona: ${merc.persona}`) >= 0);
assert(cli.indexOf(`Bio: ${merc.backstory}`) > cli.indexOf(`Persona: ${merc.persona}`));
writeFileSync(join(raw, 'cli.txt'), cli);

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync);
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 1000 } });
  await ctx.route(u => u.pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(s => {
    localStorage.setItem('airaider.v5.ai', 'off');
    localStorage.setItem('airaider.v5.save', JSON.stringify(s));
  }, save);
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5199');
  await page.getByRole('button', { name: /^Continue/ }).click();
  await page.locator('.pick').first().getByRole('button', { name: 'Card', exact: true }).click();
  const profile = page.locator('.mhead .profile');
  assert.equal((await profile.locator('p').allTextContents()).join('\n'), `Persona ${merc.persona}\nBio ${merc.backstory}`);
  await page.locator('.mhead').screenshot({ path: join(samples, 'profile-desktop.png') });
  await page.setViewportSize({ width: 390, height: 900 });
  assert(await profile.evaluate(n => n.scrollWidth <= n.clientWidth + 1));
  await page.locator('.mhead').screenshot({ path: join(samples, 'profile-mobile.png') });
  assert.equal(errors.length, 0, errors.join('\n'));
  console.log('CLI and desktop/mobile GUI show Persona then Bio; no profile overflow or page errors.');
} finally { await browser.close(); }
