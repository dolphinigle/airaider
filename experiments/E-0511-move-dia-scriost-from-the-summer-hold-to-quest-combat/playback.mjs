import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage();
  await page.route('**/ai/**', route => route.abort());
  await page.route('**/e0511-check', route => route.fulfill({ contentType: 'text/html', body: '<button id="play">Play checked music</button>' }));
  await page.addInitScript(() => {
    localStorage['airaider.v5.ai'] = 'off'; window.media = [];
    const Native = window.Audio;
    window.Audio = class extends Native { constructor(...args) { super(...args); window.media.push(this); } };
  });
  await page.goto('http://127.0.0.1:5499/e0511-check');
  await page.evaluate(async () => {
    const music = await import('/src/web/audio/music.ts');
    const player = await import('/src/web/audio/player.ts');
    if (music.library.hold.some(t => /scriost/i.test(t.title))) throw Error('Dia Scriost still in hold');
    const city = music.library.hold.find(t => t.title === 'RetroRoman City');
    if (!city || city.seasons.join() !== 'summer') throw Error('Summer replacement missing');
    if (music.recordings.filter(t => t.title === 'RetroRoman City').length !== 1) throw Error('Duplicate credit/recording');
    const pair = music.library.quest.find(t => t.id === 'stronghold-dia-scriost');
    if (!pair || pair.exploration.title !== 'Norður' || pair.battle.title !== 'Dia Scriost') throw Error('Wrong quest score');
    music.library.hold.splice(0, music.library.hold.length, city); // Deterministic summer draw for this check only.
    window.music = music;
    document.querySelector('#play').onclick = () => {
      player.unlock(); music.setGameMusic('summer', null); music.unlockMusic();
      const { ctx, out } = player.output('music'); window.analyser = ctx.createAnalyser(); out.connect(window.analyser);
    };
  });
  const playing = async id => {
    await page.waitForFunction(id => window.music.currentRecording()?.id === id && window.media.some(m => m.currentSrc.includes(id) && !m.paused && m.readyState >= 2 && m.currentTime > 2), id);
    return page.evaluate(id => {
      const m = window.media.find(m => m.currentSrc.includes(id) && !m.paused && m.readyState >= 2 && m.currentTime > 2);
      const data = new Float32Array(window.analyser.fftSize); window.analyser.getFloatTimeDomainData(data);
      return { id, media: window.media.indexOf(m), seconds: m.duration, cursor: m.currentTime, peak: Math.max(...data.map(Math.abs)), title: window.music.currentRecording()?.title };
    }, id);
  };
  await page.click('#play');
  const hold = await playing('quest-peritune-retroroman-city'); assert.equal(hold.title, 'RetroRoman City'); assert(hold.peak > 0.0001);
  await page.evaluate(() => window.music.setGameMusic('summer', 'stronghold/northern-jarldom', true));
  const battle = await playing('quest-peritune-dia-scriost'); assert.equal(battle.title, 'Dia Scriost'); assert(battle.peak > 0.0001);
  await page.evaluate(() => window.music.setQuestCombat(false));
  const explore = await playing('quest-norur'); assert.equal(explore.title, 'Norður');
  const saved = await page.evaluate(i => ({ cursor: window.media[i].currentTime, paused: window.media[i].paused }), battle.media); assert(saved.paused);
  await page.evaluate(() => window.music.setQuestCombat(true));
  await page.waitForFunction(({i, cursor}) => !window.media[i].paused && window.media[i].currentTime > cursor + 0.5, {i: battle.media, cursor: saved.cursor});
  const second = await playing('quest-peritune-dia-scriost'); assert.equal(second.media, battle.media);
  await page.evaluate(() => window.music.setGameMusic('summer', null));
  await page.waitForFunction(cursor => window.media.some(m => m.currentSrc.includes('quest-peritune-retroroman-city') && !m.paused && m.currentTime > cursor + 0.5), hold.cursor);
  const returned = await playing('quest-peritune-retroroman-city'); assert.equal(returned.title, 'RetroRoman City'); assert(returned.cursor > hold.cursor + 0.5);
  writeFileSync(new URL('./raw/browser.json', import.meta.url), JSON.stringify({hold, battle, explore, savedBattle: saved, secondFight: second, returnToHold: returned}, null, 2) + '\n');
  console.log('RetroRoman City plays at home; Norður / Dia Scriost quest pair crossfades, resumes second combat and returns to the resumed hold recording.');
} finally { await browser.close(); }
