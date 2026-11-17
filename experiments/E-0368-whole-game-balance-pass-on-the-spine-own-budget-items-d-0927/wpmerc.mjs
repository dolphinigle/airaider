// E-0368 (D-0936, the designer: "optimization just means you can get more WP per merc"): per game, weeks 91-120 (or the last 30),
// a production hand's work and the Effectiveness its workers stand in (the bench's spine reads) against the levels reached: is the
// top of the ladder reached by the games that make more WP per merc?   node wpmerc.mjs raw/<label>-<seeds>-<weeks> ...
import { readFileSync } from 'node:fs';
const r1 = x => Math.round(x * 10) / 10, pct = x => `${Math.round(100 * x)}%`;
for (const base of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(`${base}.json`, 'utf8')), rows = [];
  for (const r of runs) {
    const last = r.weeks.at(-1).w, ws = r.weeks.filter(w => w.w > last - 30 && w.sr), t = k => ws.reduce((a, w) => a + w.sr[k], 0);
    const pw = t('pw') / Math.max(1, t('ph')), pe = t('pe') / Math.max(1, t('ph')), we = t('we') / Math.max(1, t('wh'));
    const end = r.weeks.at(-1);
    rows.push({ seed: r.seed, pw, pe, we, lv: t('lv') / Math.max(1, ws.length), mo: end.mo, r: end.r });
  }
  rows.sort((a, b) => b.pw - a.pw);
  console.log(`${base.split('/').pop()}: weeks ${'last 30'} · by a production hand's work, best first`);
  for (const x of rows) console.log(`  seed ${x.seed}: hand ${r1(x.pw)} WP · Eff prod ${pct(x.pe)} all ${pct(x.we)} · mean Lv ${r1(x.lv)} · Morale ${x.mo} · rungs ${x.r}`);
}
