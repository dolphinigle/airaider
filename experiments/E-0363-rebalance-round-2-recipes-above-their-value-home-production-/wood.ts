// E-0363: wood on one seed: each week its stock runs out, the week's wood made and used, the Work Yard's tier, hands and tiles, the thralls.
//   cd v5 && npx tsx ../experiments/E-0363-*/wood.ts --seed 1 --weeks 120 [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const last = Number(arg('weeks', '120')), seed = Number(arg('seed', '1')), good = arg('good', 'wood');
let s: GameState = newGame({ seed }), guard = 0, seen = 0;
while (seen < last && guard++ < (last + 1) * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  s = step(s, c.cmd).state;
  if (s.phase !== 'report' || s.week - 1 === seen) continue;
  seen = s.week - 1;
  const f = s.base.flows[good], wy = s.base.buildings['Work Yard'], w = s.base.wp['Work Yard'];
  const uses = (s.base.flowLines ?? []).filter(l => l.good === good && l.amount < 0).map(l => `${l.who} ${(-l.amount).toFixed(2)}`).join(', ');
  if ((s.stock[good] ?? 0) < 1) console.log(`wk ${seen}: ${good} stock ${(s.stock[good] ?? 0).toFixed(2)} made ${(f?.made ?? 0).toFixed(2)} used ${(f?.used ?? 0).toFixed(2)} [${uses}] · Work Yard T${wy?.tier} tiles ${wy?.tiles.join('/')} workers ${(w?.tiles?.tiles ?? []).flatMap(t => t.workers).length ? [...new Set((w?.tiles?.tiles ?? []).flatMap(t => t.workers))].length : 0} · thralls ${s.roster.thralls.length} mercs ${s.roster.mercs.length}`);
}
