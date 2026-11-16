// E-0362: one line per game from a bench run's dump and text (raw/<label>-<seeds>-<weeks>.json / .txt):
//   rungs at 60 / 120 / 240, Morale-walled (all mercs, fighters) from the text, mean Morale at 60 / 120, hard's shown odds wk 41-60,
//   gold at 60 / 120, deaths, thralls/masters at 60 / 120, weeks with thralls unhandled (thralls > masters x 4), goods decayed over
//   goods made (wk 1-60, 61-120), home WP made wk 1-60, ration weeks out (wood, linen) from the text, quests won.
//   node sum.mjs raw/r1-2-60 raw/r1-1-120 ...
import { readFileSync } from 'node:fs';
const pct = x => `${Math.round(100 * x)}%`;
for (const base of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(`${base}.json`, 'utf8')), txt = readFileSync(`${base}.txt`, 'utf8');
  const walled = [...txt.matchAll(/Morale-walled (\d+)% of mercs \(fighters (\d+)%\)/g)].map(m => `${m[1]}/${m[2]}%`);
  const out = [...txt.matchAll(/weeks out: vegetables [\d.]+, water [\d.]+, wood ([\d.]+), linen ([\d.]+)/g)].map(m => `${m[1]}/${m[2]}`);
  const won = [...txt.matchAll(/quests won (\d+)\/(\d+)/g)].map(m => `${m[1]}/${m[2]}`);
  runs.forEach((r, i) => {
    const at = n => r.weeks.find(w => w.w === n);
    const band = (a, b) => { const ws = r.weeks.filter(w => w.w >= a && w.w <= b); const d = ws.reduce((x, w) => x + (w.dw ?? 0), 0), m = ws.reduce((x, w) => x + (w.hw ?? 0), 0); return ws.length && m ? pct(d / m) : '-'; };
    const hard = r.weeks.filter(w => w.w >= 41 && w.w <= 60 && w.o?.hard != null).map(w => w.o.hard);
    const unh = r.weeks.filter(w => w.mp && w.mp[4] > w.mp[5] * 4).length;
    const tm = n => (at(n)?.mp ? `${at(n).mp[4]}/${at(n).mp[5]}` : '-');
    const hw60 = r.weeks.filter(w => w.w <= 60).reduce((a, w) => a + (w.hw ?? 0), 0);
    const last = r.weeks.at(-1).w;
    console.log(`${base.split('/').pop()} s${r.seed}: rungs ${at(60)?.r ?? '-'}/${at(120)?.r ?? '-'}${last >= 240 ? `/${at(240)?.r}` : ''} · walled ${walled[i] ?? '-'} · Morale ${at(60)?.mo ?? '-'}/${at(120)?.mo ?? '-'} · hard41-60 ${hard.length ? pct(hard.reduce((a, x) => a + x, 0) / hard.length) : '-'} · gold ${at(60)?.gold ?? '-'}/${at(120)?.gold ?? '-'} · deaths ${r.deaths.length} · thralls/masters ${tm(60)} ${tm(120)} · unhandled ${unh} wk · decay/made ${band(1, 60)} ${band(61, 120)} · homeWP60 ${Math.round(hw60)} · out wood/linen ${out[i] ?? '-'} · won ${won.length === runs.length ? won[i] : '-'}`);
  });
}
