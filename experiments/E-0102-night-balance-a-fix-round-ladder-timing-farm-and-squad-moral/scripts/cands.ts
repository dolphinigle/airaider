import { newGame, step, choices } from '/home/irvan/airaider-night/v5/src/engine/index';
import { autoPick, candidates } from '/home/irvan/airaider-night/v5/src/cli/policy';
const [, , seed = '8', stopWeek = '7'] = process.argv;
let s = newGame({ seed: Number(seed) }); let guard = 0;
while (!(s.week === Number(stopWeek) && s.phase === 'plan' && autoPick(s, choices(s))!.id === 'end')) { s = step(s, autoPick(s, choices(s))!.cmd).state; if (++guard > 5000) break; }
console.log('held', s.base.prestige.held, 'research', JSON.stringify(s.base.research), 'gold', s.gold);
for (const c of candidates(s).sort((a, b) => b.score - a.score).slice(0, 14)) console.log(c.score, c.label, 'short', c.short.join(','), 'prestige', c.prestige, 'gold', c.gold);
console.log(candidates(s).filter(c => c.building === 'Farm').map(c => c.label + ' ' + c.score + ' ' + c.short));
import { researchOpen } from '/home/irvan/airaider-night/v5/src/engine/index';
console.log(JSON.stringify(researchOpen(s)));
import { needItems } from '/home/irvan/airaider-night/v5/src/engine/base';
console.log(JSON.stringify(needItems('Food')));
