import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage();
  await page.route('**/ai/**', route => route.abort());
  await page.route('**/e0490-check', route => route.fulfill({ contentType: 'text/html', body: '<button id="play">Play summer hold music</button>' }));
  await page.addInitScript(() => {
    localStorage['airaider.v5.ai'] = 'off';
    window.media = [];
    const Native = window.Audio;
    window.Audio = class extends Native { constructor(...args) { super(...args); window.media.push(this); } };
  });
  await page.goto('http://localhost:5499/e0490-check');
  await page.evaluate(async () => {
    const music = await import('/src/web/audio/music.ts');
    const player = await import('/src/web/audio/player.ts');
    if (music.recordings.some(t => t.id === 'perigrine-grandeur')) throw Error('Rejected recording remains');
    const pick = music.library.hold.find(t => t.id === 'happy-ukulele');
    if (!pick || pick.seasons.join() !== 'summer') throw Error('Missing summer replacement');
    // Force the selected production recording for this playback check only.
    music.library.hold.splice(0, music.library.hold.length, pick);
    document.querySelector('#play').onclick = () => {
      player.unlock(); music.setGameMusic('summer', null); music.unlockMusic();
      const { ctx, out } = player.output('music');
      window.analyser = ctx.createAnalyser(); out.connect(window.analyser);
    };
    window.musicModule = music;
  });
  await page.click('#play');
  await page.waitForFunction(() => window.media.some(m => m.currentSrc.includes('happy-ukulele') && m.currentTime > 2 && !m.paused));
  const result = await page.evaluate(() => {
    const m = window.media.find(m => m.currentSrc.includes('happy-ukulele'));
    const a = new Float32Array(window.analyser.fftSize); window.analyser.getFloatTimeDomainData(a);
    return { title: window.musicModule.currentRecording().title, seconds: m.duration, cursor: m.currentTime, peak: Math.max(...a.map(Math.abs)), url: m.currentSrc };
  });
  assert.equal(result.title, 'Happy Ukulele');
  assert(result.seconds > 95 && result.seconds < 97);
  assert(result.peak > 0.0001);
  writeFileSync(new URL('./raw/browser-playback.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
  console.log(result);
} finally { await browser.close(); }
