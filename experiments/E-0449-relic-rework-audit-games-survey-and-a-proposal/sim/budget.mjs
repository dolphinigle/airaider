import * as D from '/home/irvan/airaider/4/tools/balance/derive.mjs';
import { T } from '/home/irvan/airaider/4/tools/balance/tunables.mjs';
const q=D.quest('medium',11);console.log(Object.keys(q).join(','));
const out={};for(const d of ['easy','medium','hard','nightmare']){out[d]=[];for(let L=1;L<=21;L++){const x=D.quest(d,L);out[d].push(Math.round((x.budget??0)*(1-T.COIN_SHARE[d])*T.WP_TO_GOLD))}}
console.log(JSON.stringify(out));
