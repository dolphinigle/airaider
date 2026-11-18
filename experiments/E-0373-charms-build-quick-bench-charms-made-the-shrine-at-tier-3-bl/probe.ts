// E-0373 probe (D-1009): plays the auto-player and reports charms made, the Shrine's build week, its and the Museum's and the
// Pasture's charm-era toggles, the Arsenal's Blessings and every blessing packed. from v5: `npx tsx ../experiments/E-0373-<slug>/probe.ts <seed> [weeks]`.
import { choices, newGame, step } from '../../v5/src/engine/index';
import { BATTLE_ITEM } from '../../v5/src/engine/data/battleItems';
import { autoPick } from '../../v5/src/cli/policy';

const seed = Number(process.argv[2] ?? 1), weeks = Number(process.argv[3] ?? 120);
let s = newGame({ seed });
const first: Record<string, number> = {}, made: Record<string, number> = {}, packed: Record<string, number> = {};
const mark = (k: string, on: boolean): void => { if (on && first[k] == null) first[k] = s.week; };
const WATCH: [string, string][] = [['Shrine', 'toggle:Votive Candles'], ['Shrine', 'toggle:Libations'], ['Shrine', 'toggle:Incense'], ['Shrine', 'yield:spirit essence'],
  ['Museum', 'toggle:Talismans'], ['Pasture', 'toggle:Salt Lick'], ['Arsenal', 'special:Blessings']];
let guard = 0, seenRun: unknown = null, weeksTalismansOn = 0;
while (s.history.length < weeks) {
  const c = autoPick(s, choices(s));
  if (!c) { console.log(`stuck at week ${s.week}`); break; }
  if (++guard > 5000) { console.log(`loop at week ${s.week}`); break; }
  const hist = s.history.length;
  s = step(s, c.cmd).state;
  const run = s.quest.run;
  if (run && run !== seenRun && run.items) { seenRun = run; for (const id of Object.values(run.items)) if (BATTLE_ITEM[id]?.effect === 'blessing') packed[id] = (packed[id] ?? 0) + 1; }
  if (s.history.length > hist) {
    guard = 0;
    for (const [g, n] of Object.entries(s.report?.made ?? {})) if (g === 'charms' || g === 'spirit essence') made[g] = (made[g] ?? 0) + n;
    for (const b of ['Shrine', 'Museum', 'Arsenal']) mark(b, !!s.base.buildings[b]);
    for (const [b, id] of WATCH) { const x = s.base.buildings[b]; mark(`${b} ${id}`, !!x?.nodes[id]); if (id.startsWith('toggle:')) mark(`${b} ${id} on`, !!x?.toggles[id]); }
    if (s.base.buildings.Museum?.toggles['toggle:Talismans']) weeksTalismansOn++;
  }
}
const r = (x: number): number => Math.round(x * 10) / 10;
console.log(JSON.stringify({ seed, weeks: s.history.length, made: Object.fromEntries(Object.entries(made).map(([k, v]) => [k, r(v)])), charmsStock: r(s.stock.charms ?? 0), first, weeksTalismansOn, packed }));
