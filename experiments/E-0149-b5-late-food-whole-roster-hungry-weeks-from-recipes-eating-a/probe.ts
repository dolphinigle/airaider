// E-0148 probe: replay one seed with the auto-player and, at End week of weeks A..B, print what the player sees for Food and Drink:
// the projected short mercs (hungerPreview), the Mess Hall's and the Tavern's service (staffed by someone home), the served items'
// goods and their stock, the squad, gold. npx tsx probe.ts SEED A B
import { HABITS, autoPick } from '../../v5/src/cli/policy';
import { choices, hungerPreview, newGame, previewWeek, step, servedItems, awayIds } from '../../v5/src/engine/index';
import { NEED_OF } from '../../v5/src/engine/base/tree';

const [seed, A, B] = process.argv.slice(2).map(Number) as [number, number, number];
if (process.env.HABITS_SET) Object.assign(HABITS, JSON.parse(process.env.HABITS_SET));
let s = newGame({ seed });
while (s.history.length < B) {
  const cs = choices(s), c = autoPick(s, cs);
  if (!c) throw new Error('stuck');
  if (c.id === 'end' && s.week >= A) {
    const pv = previewWeek(s), hl = hungerPreview(s, pv), away = new Set(awayIds(s));
    const line: string[] = [];
    for (const need of ['Food', 'Drink']) {
      const bn = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!, b = s.base.buildings[bn];
      const home = b ? b.jobs.flatMap(j => j.workers).filter(w => !away.has(w)).length : 0;
      const items = servedItems(s, need).map(i => `${i.tier}:${i.goods.map(g => `${g} ${Math.round((s.stock[g] ?? 0) * 10) / 10}`).join('|')}`);
      line.push(`${need}: ${bn} ${b ? `t${b.tier} home ${home}` : 'none'} items [${items.join('; ')}] shortNow ${hl.filter(h => h.need === need && h.shortNow).length}`);
    }
    const short = hungerPreview(s, pv).length;
    const fs = (need: 'Food' | 'Drink') => [...new Set(s.roster.mercs.map(m => Math.round((pv.fed[need][m.id] ?? 0) * 100)))].join('/');
    console.log(`fed shares Food ${fs('Food')} Drink ${fs('Drink')} · goods ${pv.goods.filter(x => ['vegetables','fruit','meat','fish','water','juice','milk','bread','beer'].includes(x.good)).map(x => `${x.good} ${Math.round(x.before*10)/10}+${Math.round(x.made*10)/10}-${Math.round(x.used*10)/10}`).join(', ')}`);
    console.log(`wk ${s.week}: mercs ${s.roster.mercs.length} gold ${s.gold} squad ${s.quest.plan.squad.length} · ${line.join(' · ')} · hunger lines ${short} · Food short ${s.roster.mercs.filter(m => (pv.fed.Food[m.id] ?? 0) < 1 - 1e-9).length}`);
  }
  s = step(s, c.cmd).state;
}
