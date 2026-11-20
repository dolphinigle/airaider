// Writes the games test/gui/pay.mjs loads (the designer, 2026-11-20: "i can give a quest that deals 80 gold and 10 wood"): the card
// states its whole reward, half gold and its drop slots as dealt.
//   npx tsx test/gui/pay-save.ts <dir>  →  <dir>/pay-board.json: seed 4 played by the auto-player to week 6, on the quest board with a
//   card carrying a material slot picked and its squad filled; <dir>/pay-reward.json: that quest sent and played to the Reward screen.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 4 });
while (s.week < 6) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
s.events.active = [];
s.quest.plan = { quest: null, squad: [] };
const q = s.quest.board.find(x => x.nodes.some(n => n.drop?.kind === 'goods')) ?? s.quest.board[0]!;
s = step(s, { t: 'selectQuest', quest: q.id }).state;
s = step(s, { t: 'fillSquad' }).state;
writeFileSync(join(dir, 'pay-board.json'), JSON.stringify(s));
let r = s;
for (let i = 0; i < 400 && r.screen.name !== 'reward'; i++) {
  const cs = choices(r), c = cs.find(x => x.id === 'ok') ?? cs.find(x => x.id === 'end') ?? cs.find(x => x.id === 'goall') ?? cs.find(x => x.id === 'go');
  if (!c) break;
  r = step(r, c.cmd).state;
}
writeFileSync(join(dir, 'pay-reward.json'), JSON.stringify(r));
const run = r.quest.run;
console.log(JSON.stringify({ drops: q.nodes.flatMap(n => (n.drop ? [n.drop.kind === 'goods' ? `${n.drop.qty} ${n.drop.good}` : n.drop.kind === 'ticket' ? n.drop.ticket.kind : n.drop.kind] : [])), screen: r.screen.name, result: run?.result, paid: run?.paid, banked: run?.banked.goods }));
