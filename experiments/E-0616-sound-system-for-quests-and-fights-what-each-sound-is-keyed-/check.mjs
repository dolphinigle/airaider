// The page: every choice of the three players has its sounds and plays; the tabs fit at each width. node check.mjs
import { createRequire } from 'node:module';
import { readdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const { chromium } = createRequire('/home/irvan/airaider/3/v5/package.json')('playwright');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync);
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: shell }); }
const errs = [], here = import.meta.dirname, p = await b.newPage({ viewport: { width: 1200, height: 950 } });
p.on('pageerror', e => errs.push(String(e)));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('file://' + here + '/raw/page/index.html');
const live = () => p.evaluate(() => __bench.live());
console.log('sequences, then any missing clip or bad time:', await p.evaluate(() => {
  const { st, PL, by, ROOMS, CUR, FOES } = __sys, was = { ...st }, bad = new Set();
  let n = 0;
  const see = id => {
    for (const x of [false, true]) {
      const o = PL[id][0](x);
      n++;
      if (!o.length) bad.add(id + ' empty');
      for (const e of o) {
        const c = by[e.s]?.[e.k];
        if (!c) bad.add(e.s + '/' + e.k);
        else if (!(e.t >= 0) || e.t + c.sec / e.r > PL[id][1] + 1.2) bad.add(e.s + ' at ' + e.t);
      }
    }
  };
  ROOMS.forEach((_, i) => ['Clear', 'Rain', 'Snowfall'].forEach(w => { Object.assign(st, { room: i, wx: w }); see('step'); }));
  CUR.forEach((c, i) => c[2].forEach((_, a) => ['It works', 'It fails'].forEach(e => { Object.assign(st, { cur: i, act: a, end: e }); see('cur'); })));
  FOES.forEach((_, i) => ['Fight opens', 'It attacks', 'You hit it', 'It falls'].forEach(m => ['blade', 'blunt', 'bow', 'fire'].forEach(w => { Object.assign(st, { foe: i, mom: m, wep: w }); see('foe'); })));
  Object.assign(st, was);
  return [n, ...bad];
}));
let ok = 0;
const press = ['[data-pl=step][data-n="0"]', '[data-pl=step][data-n="1"]', '[data-pl=cur][data-n="0"]', '[data-pl=cur][data-n="1"]', '[data-pl=foe][data-n="0"]', '[data-pl=foe][data-n="1"]', '[data-st=foe][data-v="0"]', '[data-st=mom][data-v="It falls"]', '[data-st=cur][data-v="3"]'];
for (const s of press) { await p.click(s); await p.waitForTimeout(250); if (await live()) ok++; else console.log('silent', s); }
console.log('plays', ok, 'of', press.length);
for (const w of [1200, 720, 390]) {
  await p.setViewportSize({ width: w, height: 950 });
  for (const t of ['ui', 'fight', 'sys']) {
    await p.click('#t-' + t);
    console.log(w, t, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'small buttons', await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.offsetParent && x.offsetHeight < 44).length));
  }
  await p.screenshot({ path: `${here}/raw/sys-${w}.png`, fullPage: true });
}
await p.click('#t-ui');
const ds = await p.$$('#done button');
let q = 0;
for (const x of ds) { await x.click(); await p.waitForTimeout(60); if (await live()) q++; }
console.log('settled sounds', q, 'of', ds.length);
await p.click('#t-fight');
await p.click('#pnew');
await p.waitForTimeout(150);
console.log('mixer sounds', await live());
console.log('errors:', errs.length ? errs : 'none');
await b.close();
