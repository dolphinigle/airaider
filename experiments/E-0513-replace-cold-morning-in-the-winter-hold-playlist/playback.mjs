import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage();
  await page.route('**/ai/**', route => route.abort());
  await page.route('**/e0513-check', route => route.fulfill({ contentType: 'text/html', body: '<button id="play">Play winter hold music</button>' }));
  await page.addInitScript(() => {
    localStorage['airaider.v5.ai'] = 'off';
    window.media = [];
    const Native = window.Audio;
    window.Audio = class extends Native { constructor(...args) { super(...args); window.media.push(this); } };
  });
  await page.goto('http://localhost:5499/e0513-check');
  await page.evaluate(async () => {
    const music = await import('/src/web/audio/music.ts');
    const player = await import('/src/web/audio/player.ts');
    if (music.recordings.some(t => t.id === 'cold-morning')) throw Error('Rejected recording remains');
    const pick = music.library.hold.find(t => t.id === 'quest-peritune-glimmering-woods');
    if (!pick || pick.seasons.join() !== 'winter') throw Error('Missing winter replacement');
    // Force the selected production recording for this playback check only.
    music.library.hold.splice(0, music.library.hold.length, pick);
    document.querySelector('#play').onclick = () => {
      player.unlock(); music.setGameMusic('winter', null); music.unlockMusic();
      const { ctx, out } = player.output('music');
      window.analyser = ctx.createAnalyser(); out.connect(window.analyser);
    };
    window.musicModule = music;
  });
  await page.click('#play');
  await page.waitForFunction(() => window.media.some(m => m.currentSrc.includes('quest-peritune-glimmering-woods') && m.currentTime > 2 && !m.paused));
  const result = await page.evaluate(() => {
    const m = window.media.find(m => m.currentSrc.includes('quest-peritune-glimmering-woods') && !m.paused && m.readyState >= 2 && m.currentTime > 2);
    const a = new Float32Array(window.analyser.fftSize); window.analyser.getFloatTimeDomainData(a);
    return { title: window.musicModule.currentRecording().title, seconds: m.duration, cursor: m.currentTime, peak: Math.max(...a.map(Math.abs)), url: m.currentSrc };
  });
  assert.equal(result.title, 'Glimmering Woods');
  assert(result.seconds > 60);
  assert(result.peak > 0.0001);
  writeFileSync(new URL('./raw/browser-playback.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
  console.log(result);
} finally { await browser.close(); }
