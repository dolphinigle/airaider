// Usage: node browser.cjs http://127.0.0.4:5499
const { chromium } = require(require.resolve('playwright', { paths: [__dirname + '/../../v5'] }));
const assert = require('node:assert/strict');

(async () => {
  const url = new URL('/music-mix-test', process.argv[2]).href;
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  try {
    const page = await browser.newPage();
    await page.route('**/ai/**', route => route.abort());
    await page.route(url, route => route.fulfill({ contentType: 'text/html', body: '<button>Start audio</button>' }));
    await page.addInitScript(() => {
      localStorage.setItem('airaider.v5.ai', 'off');
      const AudioElement = window.Audio;
      window.media = [];
      window.Audio = class extends AudioElement {
        constructor(...args) { super(...args); window.media.push(this); }
      };
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (target, ...ports) {
        if (target === this.context.destination) window.finalNode = this;
        return connect.call(this, target, ...ports);
      };
    });
    await page.goto(url);
    await page.evaluate(async () => {
      const refresh = (await import('/@react-refresh')).default;
      refresh.injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => {};
      window.$RefreshSig$ = () => type => type;
      window.__vite_plugin_react_preamble_installed__ = true;
      window.music = await import('/src/web/audio/music.ts');
      const player = await import('/src/web/audio/player.ts');
      // Import the same default preferences as the game.
      window.sound = await import('/src/web/sound.tsx');
      document.querySelector('button').onclick = () => {
        player.unlock();
        window.music.setGameMusic(null, 'wastes/cultists');
      };
    });
    await page.click('button');
    await page.waitForFunction(() => window.music.currentRecording()?.id === 'quest-nowhere-land');
    await page.evaluate(async () => {
      const ctx = window.finalNode.context;
      const processor = `
        class Meter extends AudioWorkletProcessor {
          constructor() {
            super();
            this.port.onmessage = () => { this.left = Math.round(sampleRate * 3); this.energy = 0; this.count = 0; this.peak = 0; };
          }
          process(inputs) {
            if (this.left > 0 && inputs[0].length) {
              const n = Math.min(this.left, inputs[0][0].length);
              for (const channel of inputs[0]) {
                for (let i = 0; i < n; i++) {
                  this.energy += channel[i] ** 2;
                  this.peak = Math.max(this.peak, Math.abs(channel[i]));
                }
                this.count += n;
              }
              this.left -= n;
              if (this.left === 0) this.port.postMessage({rms: 10*Math.log10(this.energy/this.count), peak: 20*Math.log10(this.peak)});
            }
            return true;
          }
        }
        registerProcessor('meter', Meter);`;
      const resource = URL.createObjectURL(new Blob([processor], {type: 'text/javascript'}));
      await ctx.audioWorklet.addModule(resource);
      URL.revokeObjectURL(resource);
      const meter = new AudioWorkletNode(ctx, 'meter', {numberOfOutputs: 0});
      window.finalNode.connect(meter);
      window.measure = () => new Promise(resolve => { meter.port.onmessage = e => resolve(e.data); meter.port.postMessage('start'); });
    });
    const sample = () => page.evaluate(() => window.measure());
    await page.waitForTimeout(1200);
    const travel = await sample();
    await page.evaluate(() => window.music.setQuestCombat(true));
    await page.waitForFunction(() => window.music.currentRecording()?.id === 'quest-combat-one');
    await page.waitForTimeout(1200);
    const playhead = () => page.evaluate(() => window.media.find(a => a.currentSrc.includes('quest-combat-one.ogg')).currentTime);
    const duringFirst = await playhead();
    const battle = await sample();
    const hitSample = () => page.evaluate(async () => {
      const timer = setInterval(() => window.sound.sfx('hit', {k: 0.5}), 500);
      try { return await window.measure(); } finally { clearInterval(timer); }
    });
    const hits = await hitSample();
    await page.evaluate(() => { window.sound.setSoundPrefs({music: 0}); });
    await page.waitForTimeout(800);
    const muted = await sample();
    const hitsOnly = await hitSample();
    const expectedEntry = await page.evaluate(() => window.music.currentRecording().entry_seconds);
    assert(duringFirst >= expectedEntry && duringFirst < expectedEntry + 4);
    await page.evaluate(() => window.music.setQuestCombat(false));
    await page.waitForFunction(() => window.media.some(a => a.currentSrc.includes('quest-combat-one.ogg') && a.paused));
    const parked = await playhead();
    await page.evaluate(() => window.music.setQuestCombat(true));
    await page.waitForFunction(saved => window.media.some(a => a.currentSrc.includes('quest-combat-one.ogg') && a.currentTime > saved + 0.3), parked);
    assert(await playhead() < parked + 3);
    assert(travel.rms > -80 && battle.rms > -80 && muted.rms < -90);
    console.log(JSON.stringify({expectedEntry, duringFirst, parked, travel, battle, hitsAndBattle: hits, hitsOnly, musicSliderAtZeroIsSilent: muted.peak === -Infinity}));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
