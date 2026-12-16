// Private candidate preview, without changing production catalog/audio or contacting AI.
// node experiments/E-0535-*/browser-preview.mjs [--port 5499]
// Uses actual music.ts scene/combat boundaries, not a simulated week or listening verdict.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../..'), v5 = join(root, 'v5');
const require = createRequire(join(v5, 'package.json')), { chromium } = require('playwright');
const port = Number(process.argv[process.argv.indexOf('--port') + 1]) || 5499;
const url = `http://127.0.0.1:${port}`, candidate = realpathSync(join(here, 'raw/candidate/music'));
const out = join(here, 'raw/browser-preview');
mkdirSync(out, { recursive: true });
const catalog = JSON.parse(readFileSync(join(candidate, 'library.json'), 'utf8'));
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const originals = ['v5/src/web/audio/music.ts', 'v5/src/web/sound.tsx', 'v6/apps/game/music/library.json', 'v6/apps/game/music/CREDITS.txt'];
const before = Object.fromEntries(originals.map(p => [p, hash(join(root, p))]));
const config = join(v5, '.tmp/e0535-preview.config.mts');
mkdirSync(dirname(config), { recursive: true });
// The Vite-only transform substitutes the candidate catalog and private audio URL.
// Files on disk and all scene, fade, loop and credit implementation stay unchanged.
writeFileSync(config, `import {mergeConfig} from 'vite';
import base from '../vite.config';
const candidate=${JSON.stringify(candidate)};
export default mergeConfig(base,{
 cacheDir:${JSON.stringify(join(v5, '.tmp/e0535-vite-cache'))},
 server:{host:'127.0.0.1',port:${port},strictPort:true,fs:{allow:[candidate]},proxy:{'/ai/':'http://127.0.0.1:5498'}},
 plugins:[{name:'e0535-private-candidate',enforce:'pre',transform(code,id){
  if(!id.split('?')[0].endsWith('/src/web/audio/music.ts')) return;
  const a="import catalog from '../../../../v6/apps/game/music/library.json';";
  const b='media.src = new URL(\x60../../../../v6/apps/game/music/audio/\x24{track.id}.ogg\x60, import.meta.url).href;';
  if(!code.includes(a)||!code.includes(b)) throw Error('Preview transform no longer matches production module');
  return code.replace(a,'import catalog from '+JSON.stringify(candidate+'/library.json')+';')
   .replace(b,'media.src = \x60/@fs'+candidate+'/audio/\x24{track.id}.ogg\x60;');
 }}]
});\n`);
const log = [];
const server = spawn(join(v5, 'node_modules/.bin/vite'), ['--config', config], { cwd: v5, env: { ...process.env, AI_PROXY_PORT: '5498' }, stdio: ['ignore', 'pipe', 'pipe'] });
for (const stream of [server.stdout, server.stderr]) stream.on('data', b => { log.push(String(b)); writeFileSync(join(out, 'vite.log'), log.join('')); });
const result = { candidate, catalog_sha256: hash(join(candidate, 'library.json')), production_before: before,
  boundary: 'Actual scene/combat player API; one representative per source/role; no human listening or full quest simulation.',
  port, blockedAI: [], errors: [], playback: [], credits: null };
let browser;
try {
  let up = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error('Preview Vite exited: ' + log.join(''));
    try { if ((await fetch(url, { signal: AbortSignal.timeout(2000) })).ok) { up = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  assert(up, 'Preview server did not start');
  const cache = join(homedir(), '.cache/ms-playwright');
  const shell = existsSync(cache) ? readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync) : undefined;
  const options = { args: ['--autoplay-policy=no-user-gesture-required'] };
  try { browser = await chromium.launch(options); } catch { browser = await chromium.launch({ ...options, executablePath: process.env.PW_CHROME ?? shell }); }
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.route('**/*', r => {
    if (new URL(r.request().url()).pathname.startsWith('/ai/')) { result.blockedAI.push(r.request().url()); return r.abort(); }
    // Art/font fetching is outside this music check; avoid waiting on large media trees.
    if (['image', 'font'].includes(r.request().resourceType())) return r.abort();
    return r.continue();
  });
  await ctx.addInitScript(() => {
    localStorage.setItem('airaider.v5.ai', 'off');
    localStorage.removeItem('airaider.v5.save');
    localStorage.setItem('airaider.v5.sound', JSON.stringify({ muted: false, volume: 0.5, music: 0.7, effects: 0, ambience: 0, voices: false }));
    const NativeAudio = window.Audio;
    window.__musicElements = [];
    window.Audio = function(...args) { const media = new NativeAudio(...args); window.__musicElements.push(media); return media; };
    window.Audio.prototype = NativeAudio.prototype;
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => result.errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) result.errors.push(m.text()); });
  console.log('preview server ready');
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('[data-testid="new-game"]', { timeout: 90000 });
  console.log('title ready');
  await page.evaluate(async () => {
    window.__music = await import('/src/web/audio/music.ts');
    window.__player = await import('/src/web/audio/player.ts');
  });
  await page.locator('[data-testid="new-game"]').click();
  await page.locator('[data-testid="diff-begin"]').click();
  await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]', { timeout: 60000 });
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) await begin.first().click();
  await page.locator('[data-testid="settings-btn"] button').click();
  await page.locator('summary:has-text("Music credits")').click();
  result.credits = await page.locator('[data-testid="settings"] .snd details li').evaluateAll(items => {
    const selected = items.filter(li => /MusMus free BGM terms|YouFulca free game-music terms/.test(li.textContent));
    return selected.map(li => ({ text: li.textContent, links: [...li.querySelectorAll('a')].map(a => ({ label: a.textContent, href: a.href })) }));
  });
  assert.equal(result.credits.filter(x => x.links.some(a => a.label === 'MusMus free BGM terms')).length, 14);
  assert.equal(result.credits.filter(x => x.links.some(a => a.label === 'YouFulca free game-music terms')).length, 27);
  for (const credit of result.credits) {
    for (const a of credit.links) {
      if (a.label === 'MusMus free BGM terms') assert.equal(a.href, 'https://musmus.main.jp/info.html');
      if (a.label === 'YouFulca free game-music terms') assert.equal(a.href, 'https://youfulca.com/kiyaku_jp/');
    }
    assert(!credit.links.some(a => a.href.includes('creativecommons.org')));
  }
  await page.screenshot({ path: join(out, 'settings-credits.png'), fullPage: true });
  await page.keyboard.press('Escape');

  const cases = [
    { id: 'musmus-bgm-093', role: 'hold' },
    { id: 'youfulca-town-nostalgia', role: 'hold' },
    { id: 'nakarada-planning', role: 'hold' },
    { id: 'musmus-bgm-094', role: 'exploration' },
    { id: 'youfulca-dungeon-cave', role: 'exploration' },
    { id: 'nakarada-frost', role: 'exploration' },
    { id: 'musmus-bgm-170', role: 'battle' },
    { id: 'youfulca-battle-the-abysswalker', role: 'battle' },
    { id: 'quest-riders-of-ragnarok', role: 'battle', note: 'Existing Nakarada battle paired with new Frost; no new Nakarada battles selected.' },
  ];
  for (const item of cases) {
    const pair = catalog.quest.find(p => p[item.role === 'battle' ? 'battle' : 'exploration'].id === item.id);
    const track = item.role === 'hold' ? catalog.hold.find(t => t.id === item.id) : pair?.[item.role];
    assert(track, 'Missing selected representative ' + item.id);
    const site = item.role === 'hold' ? null : Object.keys(catalog.routes).find(k => k.includes('/') && catalog.routes[k] === pair.id);
    // Hold bags are isolated with a temporary in-memory playlist before the first visit to these seasons.
    await page.evaluate(({ id, role, site, track }) => {
      const m = window.__music;
      m.setGameMusic(null, null);
      if (role === 'hold') {
        // A previously visited actual season may have a populated bag. An isolated in-memory
        // season selects this exact recording through the same nextHold/playback code.
        const previewSeason = 'e0535-' + id;
        m.library.hold.push({ ...track, seasons: [previewSeason] });
        m.setGameMusic(previewSeason, null);
      } else m.setGameMusic('winter', site, role === 'battle');
      window.__player.unlock(); m.unlockMusic();
    }, { ...item, site, track });
    await page.waitForFunction(id => window.__music.currentRecording()?.id === id && window.__musicElements.some(a => a.src.includes(id+'.ogg') && !a.paused && a.readyState >= 3), item.id, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const observation = await page.evaluate(async ({ id, role }) => {
      const a = window.__musicElements.findLast(a => a.src.includes(id+'.ogg'));
      const bus = window.__player.output('music'), analyser = bus.ctx.createAnalyser();
      analyser.fftSize = 1024; bus.out.connect(analyser);
      const samples = new Float32Array(1024); let peak = 0;
      for (let i = 0; i < 8; i++) { analyser.getFloatTimeDomainData(samples); peak = Math.max(peak, ...samples.map(Math.abs)); await new Promise(r => setTimeout(r, 50)); }
      bus.out.disconnect(analyser);
      const start = a.currentTime; await new Promise(r => setTimeout(r, 500));
      return { id, role, currentRecording: window.__music.currentRecording()?.id, source: a.src, duration: a.duration,
        playing: !a.paused, advanced_seconds: a.currentTime-start, loop: a.loop, context: bus.ctx.state, sampled_music_bus_peak: peak, media_error: a.error?.message ?? null };
    }, item);
    assert(observation.playing && observation.advanced_seconds > 0.2 && observation.context === 'running');
    assert(observation.sampled_music_bus_peak > 0.00001, 'Silent music bus for ' + item.id);
    assert.equal(observation.loop, item.role !== 'hold'); assert.equal(observation.media_error, null);
    if (track.clip_seconds) assert(Math.abs(observation.duration-track.clip_seconds) < 0.04);
    // Exercise native repeat near the selected body's end; no extra rendering/AI work.
    if (item.role !== 'hold') {
      await page.evaluate(id => { const a = window.__musicElements.findLast(a => a.src.includes(id+'.ogg')); a.currentTime = a.duration-0.25; }, item.id);
      await page.waitForFunction(id => { const a = window.__musicElements.findLast(a => a.src.includes(id+'.ogg')); return a.currentTime < 3 && !a.paused; }, item.id, { timeout: 10000 });
      observation.repeat_completed = true;
    }
    result.playback.push({ ...observation, title: track.title, artist: track.artist, actual_seasons: track.seasons, named_site: site, note: item.note });
    console.log('ok', item.role, item.id, observation.duration.toFixed(3), 'seconds');
  }
  // Explicit exploration -> battle -> exploration crossfade using a new paired score.
  const changeSite = Object.keys(catalog.routes).find(k => k.includes('/') && catalog.routes[k] === 'score-musmus-bgm-040');
  await page.evaluate(site => window.__music.setGameMusic('winter', site), changeSite);
  await page.waitForFunction(() => window.__music.currentRecording()?.id === 'musmus-bgm-040');
  await page.evaluate(() => window.__music.setQuestCombat(true));
  await page.waitForFunction(() => window.__music.currentRecording()?.id === 'musmus-bgm-170');
  await page.waitForTimeout(1400);
  await page.evaluate(() => window.__music.setQuestCombat(false));
  await page.waitForFunction(() => window.__music.currentRecording()?.id === 'musmus-bgm-040');
  result.combat_roundtrip = { named_site: changeSite, exploration: 'musmus-bgm-040', battle: 'musmus-bgm-170', returned: true };
  result.production_after = Object.fromEntries(originals.map(p => [p, hash(join(root, p))]));
  assert.deepEqual(result.production_after, before, 'Production files changed during preview');
  assert.deepEqual(result.errors, []);
  result.passed = true;
} catch (error) {
  result.passed = false; result.failure = String(error.stack ?? error); process.exitCode = 1;
  console.error(result.failure);
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await new Promise(r => { if (server.exitCode !== null) r(); else { server.once('exit', r); setTimeout(r, 5000); } });
  writeFileSync(join(out, 'vite.log'), log.join(''));
  writeFileSync(join(out, 'results.json'), JSON.stringify(result, null, 2)+'\n');
  rmSync(config, { force: true });
  rmSync(join(v5, '.tmp/e0535-vite-cache'), { recursive: true, force: true });
  console.log(join(out, 'results.json'));
}
