// E-0270: what the Inn's recruit is worth, open against looking for a skill: N recruits dealt and met per (work, skill) from one
// Inn (innTicket, newMerc; seeds 1..N), the mean peak skill star (unitStar), the mean of the named skill's star, the unit's worth (unitWorth, all its skills' stars in R(1★)s), and how often an
// open recruit holds the skill anyway. Penalty from argv (default P.quest.innSeekRows). Run from v5/: npx tsx ../experiments/E-0270-*/recruits.ts [rows] [N]
import { P, newGame } from '../../v5/src/engine';
import { makeBuilding } from '../../v5/src/engine/base';
import { INN_SEEK_NODE, innTicket, newMerc, unitStar, unitWorth } from '../../v5/src/engine/roster';
const rows = Number(process.argv[2] ?? P.quest.innSeekRows), N = Number(process.argv[3] ?? 400);
(P.quest as { innSeekRows: number }).innSeekRows = rows;
const r2 = (x: number): string => x.toFixed(2);
function deal(work: number, seek: string | null, seed: number): { star: number; has: number; worth: number } {
  const s = newGame({ seed });
  s.base.buildings.Inn = makeBuilding('Inn', 3);
  s.base.buildings.Inn.nodes[INN_SEEK_NODE] = 1;
  if (seek) s.base.buildings.Inn.seek = seek;
  s.base.output.Inn = work;
  const t = innTicket(s), m = newMerc(s, { leans: t.leans ?? [] });
  return { star: unitStar(m), has: (m.skills as Record<string, { star: number }>)[seek ?? 'Doctor']?.star ?? 0, worth: unitWorth(m) };
}
const skills = ['Doctor', 'Cooking', 'Melee', 'Alchemy'];
console.log(`penalty ${rows} rows, ${N} recruits a cell: mean peak skill star (the unit's star readout); for the open table also the share holding the skill and its mean star when held`);
console.log(`| work | open: peak ★, worth | ${skills.map(k => `looking ${k}: peak ★ (its ★), worth`).join(' | ')} | open holds Doctor / Cooking / Melee / Alchemy |`);
console.log(`|---|---|${skills.map(() => '---').join('|')}|---|`);
const mean = (xs: { star: number; has: number; worth: number }[], k: 'star' | 'has' | 'worth'): string => r2(xs.reduce((a, x) => a + x[k], 0) / xs.length);
for (const w of [1, 2, 3, 4, 5, 6, 8, 10]) {
  const open = Array.from({ length: N }, (_, i) => deal(w, null, 1 + i));
  const cells = skills.map(k => { const xs = Array.from({ length: N }, (_, i) => deal(w, k, 1 + i)); return `${mean(xs, 'star')} (${mean(xs, 'has')}), ${mean(xs, 'worth')}`; });
  const holds = skills.map(k => { const xs = Array.from({ length: N }, (_, i) => { const s = newGame({ seed: 1 + i }); s.base.buildings.Inn = makeBuilding('Inn', 3); s.base.output.Inn = w; const t = innTicket(s); return newMerc(s, { leans: t.leans ?? [] }).skills[k as never] ? 1 : 0; }); return `${Math.round((xs.reduce((a: number, x) => a + x, 0) / N) * 100)}%`; });
  console.log(`| ${w} | ${mean(open, 'star')}, ${mean(open, 'worth')} | ${cells.join(' | ')} | ${holds.join(' / ')} |`);
}
