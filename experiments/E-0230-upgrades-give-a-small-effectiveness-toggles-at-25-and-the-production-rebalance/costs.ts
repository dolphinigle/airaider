// E-0230 (D-0643 items 2 and 3): when the auto-player researches each Morale building and the Contracts Office, what the research
// held in Prestige, what building the Office cost (gold, goods), and what the base had that week (gold, Prestige free, held); the week
// of the first injury. Real auto-played games, AI off.
// Run from v5/: npx tsx ../experiments/E-0230-*/costs.ts [--from 1] [--seeds 6] [--weeks 60] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import { buildCost } from '../../v5/src/engine/base/tree';
import { prestigeFree } from '../../v5/src/engine/base';
import type { GameState } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const from = Number(arg('from', '1')), seeds = Number(arg('seeds', '6')), weeks = Number(arg('weeks', '60'));
const WATCH = ['Mess Hall', 'Tavern', 'Bathhouse', 'Laundry', 'Infirmary', 'Common Room', 'Contracts Office'];
const oc = buildCost('Contracts Office');
console.log(`Contracts Office build: ${oc.gold} gold + ${oc.wp} WP of ${oc.materials.join('/')} (tier ${oc.tier})`);
for (let seed = from; seed < from + seeds; seed++) {
  let s: GameState = newGame({ seed }), guard = 0, injured = 0;
  const seen = new Set<string>(), out: string[] = [];
  while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
    const c = autoPick(s, choices(s));
    if (!c) break;
    const before = { gold: s.gold, free: prestigeFree(s), held: s.base.prestige.held };
    const r = step(s, c.cmd); s = r.state;
    if (!injured && r.events.some(e => e.t === 'injury' && !e.healed)) injured = s.week;
    for (const e of s.base.prestige.entries) if (e.kind === 'research' && WATCH.includes(e.building) && !seen.has(`r${e.building}`)) {
      seen.add(`r${e.building}`); out.push(`${e.building} researched wk ${s.week} for ◆${e.cost} (free ◆${before.free} of held ${before.held}, gold ${before.gold})`);
    }
    if (s.base.buildings['Contracts Office'] && !seen.has('bOffice')) { seen.add('bOffice'); out.push(`Contracts Office built wk ${s.week} (gold ${before.gold} → ${s.gold})`); }
  }
  console.log(`seed ${seed}: first injury wk ${injured || '-'} · ${out.join(' · ')}`);
}
