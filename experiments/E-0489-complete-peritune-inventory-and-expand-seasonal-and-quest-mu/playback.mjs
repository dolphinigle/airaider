// Exercise the production browser music player against the staged catalog.
// Like v5/test/gui/week.mjs, disable AI and abort /ai/ before any page loads.
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:5497/';
const library = JSON.parse(readFileSync(new URL('./raw/release/music/library.json', import.meta.url)));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(u => u.pathname.startsWith('/ai/'), route => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem('airaider.v5.ai', 'off');
    window.media = [];
    window.Audio = class extends Audio {
      constructor(...args) { super(...args); window.media.push(this); }
    };
  });
  const blank = new URL('__e0489_music', base).href;
  await page.route(blank, route => route.fulfill({ contentType: 'text/html', body: '<button>Start audio check</button>' }));
  await page.goto(blank);
  await page.evaluate(async () => {
    window.m = await import('/src/web/audio/music.ts');
    window.p = await import('/src/web/audio/player.ts');
    document.querySelector('button').onclick = () => {
      window.p.unlock();
      window.p.setLevels({ master: 1, music: 1, effects: 0, ambience: 0, muted: false });
      const { ctx, out } = window.p.output('music');
      window.analyser = ctx.createAnalyser();
      const silent = ctx.createGain(); silent.gain.value = 0;
      out.connect(window.analyser); window.analyser.connect(silent).connect(ctx.destination);
    };
  });
  await page.getByRole('button').click();
  assert.equal(await page.evaluate(() => window.m.recordings.length), new Set([
    ...library.hold, ...library.victory, ...library.quest.flatMap(p => [p.exploration, p.battle]),
  ].map(t => t.id)).size);

  const playing = async id => {
    await page.waitForFunction(id => window.m.currentRecording()?.id === id &&
      window.media.some(a => a.currentSrc.includes(id) && !a.paused && a.currentTime > .5 && a.readyState >= 2), id);
    await page.waitForTimeout(1400);
    const result = await page.evaluate(id => {
      const a = window.media.find(a => a.currentSrc.includes(id) && !a.paused);
      const samples = new Float32Array(window.analyser.fftSize);
      window.analyser.getFloatTimeDomainData(samples);
      return { time: a.currentTime, rms: Math.sqrt(samples.reduce((n, s) => n + s * s, 0) / samples.length) };
    }, id);
    assert(result.rms > .00001, `${id}: silent Music bus`);
    return result.time;
  };
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const selected = seasons.map(s => library.hold.find(t => t.seasons.includes(s) && t.id.startsWith('peritune-complete-')));
  await page.evaluate(selected => { window.originalHold = window.m.library.hold; window.m.library.hold = selected; }, selected);
  for (const track of selected) {
    await page.evaluate(s => window.m.setGameMusic(s, null), track.seasons[0]);
    await playing(track.id);
    console.log('Season', track.seasons[0], track.title);
  }
  await page.evaluate(() => { window.m.library.hold = window.originalHold; });
  const terrains = [...new Set(library.quest.map(p => p.terrain))];
  for (const terrain of terrains) {
    const pair = library.quest.find(p => p.terrain === terrain && p.id.startsWith('peritune-score-'));
    const site = Object.keys(library.routes).find(s => s.includes('/') && library.routes[s] === pair.id);
    assert(site);
    await page.evaluate(site => window.m.setGameMusic(null, site), site);
    const exploreAt = await playing(pair.exploration.id);
    await page.evaluate(() => window.m.setQuestCombat(true));
    const battleAt = await playing(pair.battle.id);
    await page.evaluate(() => window.m.setQuestCombat(false));
    assert(await playing(pair.exploration.id) > exploreAt);
    await page.evaluate(() => window.m.setQuestCombat(true));
    assert(await playing(pair.battle.id) > battleAt);
    console.log('Quest', site, pair.exploration.title, '/', pair.battle.title, 'resumed both tracks');
  }
  await page.evaluate(() => window.m.setGameMusic(null, null));
  assert.deepEqual(errors, []);
  console.log('Four seasonal additions and ten terrain scores: audible audio, both playheads resumed, no page errors.');
} finally {
  await browser.close();
}
