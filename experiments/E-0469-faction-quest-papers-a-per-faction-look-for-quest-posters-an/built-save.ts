// E-0469 Built check: E-0469 save.ts's recipe (seed 3, auto-player, Embassy at week 12) to week 40's board.   cd v5 && npx tsx ../experiments/E-0469-*/built-save.ts <out.json>
// The nine-faction save for the tickets was this save with its one Contracts Office offer copied ten times (plain + the nine factions), by a Python edit.
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../v5/src/engine';
import { autoPick } from '../../v5/src/cli/policy';
import { makeBuilding } from '../../v5/src/engine/base';
import { EMBASSY, FACTIONS, favourKey } from '../../v5/src/engine/factions';
const out = process.argv[2]!, spread = process.argv[3] === 'spread';
let s = newGame({ seed: 3 }), n = 0;
while (s.week < 40 && n++ < 200000) {
  if (s.week >= 12 && !s.base.buildings[EMBASSY]) { s.base.buildings[EMBASSY] = makeBuilding(EMBASSY); for (const f of FACTIONS) s.stock[favourKey(f)] = 700; }
  const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
}
while (s.screen.name !== 'board' && n++ < 200000) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
console.log('screen', s.screen.name, 'week', s.week, 'board', s.quest.board.map(q => q.faction?.id ?? '-').join(','),
  'offers', (s.contracts?.offers ?? []).map(o => `${o.kind}:${o.faction?.id ?? '-'}`).join(','), 'broker', (s.broker?.requests ?? []).map(r => r.faction?.id ?? '-').join(','));
if (spread) {
  const ids = FACTIONS.map(f => f.id); let k = 0;
  const tmpl = s.quest.board.find(q => q.faction)?.faction ?? s.contracts?.offers.find(o => o.faction)?.faction ?? { id: 'kingdom', envoy: 'Aldwyn', favour: { kingdom: 4 } };
  const deal = (id: string) => ({ ...tmpl, id, event: undefined, weird: undefined, favour: { [id]: 4 } });
  s.quest.board.forEach((q, i) => { if (i > 0 && !q.threat) q.faction = deal(ids[k++ % 9]!); });
  for (const o of s.contracts?.offers ?? []) o.faction = deal(ids[k++ % 9]!);
  for (const r of s.broker?.requests ?? []) r.faction = deal(ids[k++ % 9]!);
  if (s.contracts?.offers[0]) delete s.contracts.offers[0].faction;
}
writeFileSync(out, JSON.stringify(s));
