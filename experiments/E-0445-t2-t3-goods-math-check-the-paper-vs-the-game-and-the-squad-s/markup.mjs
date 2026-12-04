// paper: the squad's 1x quest gold buys back the squad's share of goods at the Market's markup; what that costs vs the row's progress
import { loadContent } from '../../tools/balance/content.mjs';
import { derive } from '../../tools/balance/derive.mjs';
import { T } from '../../tools/balance/tunables.mjs';
const D = derive(loadContent({}));
const f = x => Math.round(x * 10) / 10;
console.log('Lv tier mercs squad mercWP | squadGoodsWP(=3*p) oneX | markup extraWP | progressWP | extra/progress | morale/merc% goodsMerc');
for (const r of D.rows.filter(r => r.L >= 6 && r.L <= 17)) {
  const sq = r.squad * r.p, mk = T.GOODS_MARKUP[r.tier - 1], extra = sq * (mk - 1);
  console.log(r.L, 'T' + r.tier, f(r.m), r.squad, f(r.p), '|', f(sq), f(r.wq.oneX), '|', mk, f(extra), '|', f(r.progress), '|', Math.round(extra / r.progress * 100) + '%', '|', Math.round(r.moraleMerc / r.p * 100) + '%', f(r.goodsMerc), 'qGot', f(r.qGot), 'producers', f(r.producers));
}
