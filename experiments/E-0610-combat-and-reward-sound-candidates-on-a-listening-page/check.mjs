// Every clip decodes, each blow plays, loudness of today against proposed, no sideways scroll, no errors. node check.mjs (from v5's modules)
import { createRequire } from 'node:module'; import { readdirSync, existsSync } from 'node:fs'; import { homedir } from 'node:os'; import { join } from 'node:path';
const { chromium } = createRequire('/home/irvan/airaider/3/v5/package.json')('playwright');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync);
let b; try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: shell }); }
const errs = [], here = import.meta.dirname, p = await b.newPage({ viewport: { width: 1200, height: 950 } });
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + here + '/raw/page/index.html');
await p.click('#pnew'); await p.waitForTimeout(250); console.log('playing after Play proposed:', await p.evaluate(() => __bench.live()));
await p.click('[data-k=w][data-v=haft]'); await p.click('[data-s=level-up][data-l=B]'); await p.click('[data-s=hit-blade][data-l=B]');
console.log(await p.evaluate(async () => {
  const B = __bench; let bad = 0, n = 0; for (const s in B.by) for (const l in B.by[s]) { n++; try { await B.buf(B.by[s][l]); } catch { bad++; } }
  const r = [`${n} clips, ${bad} fail to decode`, 'loudest 100 ms of a normal blow on flesh, dB: today / proposed'];
  const loud = async list => { const c = new OfflineAudioContext(1, 44100 * 3, 44100); for (const l of list) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = await B.buf(l.c); g.gain.value = l.v; s.connect(g).connect(c.destination); s.start(l.t); }
    const x = (await c.startRendering()).getChannelData(0); let m = 0, pk = 0; for (let i = 0; i + 4410 < x.length; i += 1000) { let q = 0; for (let j = 0; j < 4410; j++) { q += x[i + j] ** 2; pk = Math.max(pk, Math.abs(x[i + j])); } m = Math.max(m, q / 4410); } return (10 * Math.log10(m)).toFixed(1) + ' (peak ' + pk.toFixed(2) + ')'; };
  for (const [w, name] of B.W) r.push(name.padEnd(16) + await loud(B.blow(w, 'flesh', 'medium', false)) + ' / ' + await loud(B.blow(w, 'flesh', 'medium', true)));
  return r.join('\n'); }));
for (const w of [1200, 700, 390]) { await p.setViewportSize({ width: w, height: 950 }); console.log(w, 'px, sideways overflow:', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.waitForTimeout(100); await p.locator('.lanes').screenshot({ path: `${here}/raw/lanes-${w}.png` }); }
console.log('picks box:', (await p.inputValue('#out')).split('\n').slice(0, 3).join(' | ')); console.log('errors:', errs.length ? errs : 'none'); await b.close();
