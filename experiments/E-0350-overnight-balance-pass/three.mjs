// E-0290: the three paces side by side from games.ts --dump files (pace rows), by week band:
// XP (a level every N weeks, squad fighters and home workers apart), Morale (the level it supports rises one every N weeks), Prestige (rungs a week);
// and the weeks benched by injury (merc-weeks in an Infirmary bed, merc-weeks carrying an injury) from the row's fields 11 and 12.
// node three.mjs a.json,b.json,c.json [--bands 1-20,21-40,41-80,81-120]
import { readFileSync } from 'node:fs';
const argv = process.argv.slice(2), bi = argv.indexOf('--bands');
const bands = (bi >= 0 ? argv[bi + 1] : '1-20,21-40,41-80,81-120').split(',').map(b => b.split('-').map(Number));
const rows = [], seen = new Set();
for (const f of argv[0].split(',')) for (const r of JSON.parse(readFileSync(f, 'utf8')).pace) { const k = `${r.seed}:${r.w}`; if (!seen.has(k)) { seen.add(k); rows.push(r); } }
const by = {}; for (const r of rows) (by[r.seed] ??= []).push(r); for (const s of Object.values(by)) s.sort((a, b) => a.w - b.w);
const nSeeds = Object.keys(by).length, f1 = x => (isFinite(x) ? x.toFixed(1) : '-'), f2 = x => (isFinite(x) ? x.toFixed(2) : '-');
const mean = xs => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
console.log(`${nSeeds} seeds · band: XP a level every N wk (fighters / home; levels a merc a week) · Morale: support level start -> end, a level every N wk; mean Morale · Prestige rungs start -> end (a week) · injury: merc-wk in a bed and carrying an injury a seed-week (share of mercs), weeks in bed an injury`);
for (const [a, b] of bands) {
  let gF = 0, nF = 0, gH = 0, nH = 0, bed = 0, inj = 0, mw = 0, wk = 0; const sup0 = [], sup1 = [], r0 = [], r1 = [], mor = [];
  for (const rs of Object.values(by)) {
    const band = rs.filter(r => r.w >= a && r.w <= b); if (!band.length) continue;
    const before = rs.filter(r => r.w < a).at(-1);
    sup0.push(mean((before ?? band[0]).m.map(x => x[7]))); sup1.push(mean(band.at(-1).m.map(x => x[7])));
    r0.push(before ? before.r : 0); r1.push(band.at(-1).r);
    let prev = before ? new Map(before.m.map(x => [x[0], x])) : null;
    for (const r of band) {
      wk++; mw += r.m.length;
      for (const x of r.m) {
        mor.push(x[5]); if (x[12]) bed++; if (x[11] > 0) inj++;
        const p = prev?.get(x[0]); if (!p) continue;
        const g = Math.max(0, x[1] - p[1]); if (x[8]) { gF += g; nF++; } else { gH += g; nH++; }
      }
      prev = new Map(r.m.map(x => [x[0], x]));
    }
  }
  const W = b - a + 1, lvF = gF / nF, lvH = gH / nH, s0 = mean(sup0), s1 = mean(sup1), dR = mean(r1) - mean(r0);
  console.log(`  wk ${a}-${b}: XP every ${f1(1 / lvF)} / ${f1(1 / lvH)} wk (${f2(lvF)} / ${f2(lvH)}) · Morale support ${f1(s0)} -> ${f1(s1)}, every ${f1(W / (s1 - s0))} wk; Morale ${f1(mean(mor))} · rungs ${f1(mean(r0))} -> ${f1(mean(r1))} (${f2(dR / W)} a wk) · in bed ${f2(bed / wk)} (${(100 * bed / mw).toFixed(1)}%), injured ${f2(inj / wk)} (${(100 * inj / mw).toFixed(1)}%)`);
}
