// E-0290: three prices for the Inn's Wanted notice (D-0669, D-0690), computed with no bench: N recruits dealt and met per (work, named skill)
// as E-0270's recruits.ts, then read under each option: now (P.quest.innSeekRows as set); A: the row read 4 lower (innSeekRows 4);
// B: the named skill at exactly its minimum star (no roll above it); C: one fewer other starred skill (a random one of the recruit's other
// skills above 1★ is dropped: one fewer free skill roll). Mean peak skill star (unitStar) and worth (unitWorth). Run from v5/: npx tsx ../experiments/E-0290-*/wanted.ts [N]
import { P, newGame } from '../../v5/src/engine';
import { makeBuilding } from '../../v5/src/engine/base';
import { INN_SEEK_NODE, innTicket, newMerc, unitStar, unitWorth } from '../../v5/src/engine/roster';
import { minStar } from '../../v5/src/engine/roster/tickets';
import type { Merc, SkillName } from '../../v5/src/engine/types';
const N = Number(process.argv[2] ?? 300), base = P.quest.innSeekRows;
const setRows = (n: number): void => { (P.quest as { innSeekRows: number }).innSeekRows = n; };
function deal(work: number, seek: string | null, seed: number): Merc {
  const s = newGame({ seed });
  s.base.buildings.Inn = makeBuilding('Inn', 3);
  s.base.buildings.Inn.nodes[INN_SEEK_NODE] = 1;
  if (seek) s.base.buildings.Inn.seek = seek;
  s.base.output.Inn = work;
  return newMerc(s, { leans: innTicket(s).leans ?? [] });
}
const COMMON = new Set(['Nature', 'Athletics', 'Mining']);
const atMin = (m: Merc, k: string): Merc => ({ ...m, skills: { ...m.skills, [k]: { ...m.skills[k as SkillName]!, star: minStar(k as SkillName) } } });
const oneFewer = (m: Merc, k: string, i: number): Merc => {
  const others = Object.entries(m.skills).filter(([n, v]) => n !== k && !COMMON.has(n) && (v?.star ?? 1) > 1).map(([n]) => n);
  if (!others.length) return m; const drop = others[i % others.length]!; const sk = { ...m.skills }; delete sk[drop as SkillName]; return { ...m, skills: sk };
};
const f = (ms: Merc[]): string => `${(ms.reduce((a, m) => a + unitStar(m), 0) / ms.length).toFixed(2)} / ${(ms.reduce((a, m) => a + unitWorth(m), 0) / ms.length).toFixed(2)}`;
const skills = ['Cooking', 'Melee', 'Doctor', 'Alchemy'];
console.log(`N ${N} a cell · peak ★ / worth · now = innSeekRows ${base}`);
console.log('| work | open | named | now | A: 4 rows | B: named at its minimum ★ | C: one fewer other skill |');
console.log('|---|---|---|---|---|---|---|');
for (const w of [1, 3, 4, 6, 8]) {
  setRows(base); const open = Array.from({ length: N }, (_, i) => deal(w, null, 1 + i));
  for (const k of skills) {
    setRows(base); const now = Array.from({ length: N }, (_, i) => deal(w, k, 1 + i));
    setRows(4); const a = Array.from({ length: N }, (_, i) => deal(w, k, 1 + i)); setRows(base);
    console.log(`| ${w} | ${f(open)} | ${k} (min ${minStar(k as SkillName)}★) | ${f(now)} | ${f(a)} | ${f(now.map(m => atMin(m, k)))} | ${f(now.map((m, i) => oneFewer(m, k, i)))} |`);
  }
}
