// D-1103 point 994: Value gates mod types; the relic's star sets its entries' rarity as a lootbox's star does (tierOdds(boxCap, boxIr(star))).
import {base,tierOdds,boxIr} from './paper.mjs';
import {relicStars2} from './map.mjs';
const stars=[1,1.5,2,2.5,3,3.5,4,4.5,5], BOXCAP=+process.argv[2]||10;
function modDist(S){const o=tierOdds(BOXCAP,boxIr(S));const ps={};let W=0;for(const s of stars){if(s>S)continue;const t=2*(s-1);ps[s]=o[t];W+=o[t]}for(const s in ps)ps[s]/=W;return ps}
for(const S of stars){const d=modDist(S);console.log('relic',S,'mean mod star',stars.reduce((a,s)=>a+(d[s]||0)*s,0).toFixed(2))}
function mix(d){const rs=relicStars2(d),out={};for(const S in rs){const md=modDist(+S);for(const s in md)out[s]=(out[s]||0)+rs[S]*md[s]}return out}
function bestOf(dist,N){let cdf=0,E=0;for(const s of stars){if(!dist[s])continue;const prev=cdf;cdf+=dist[s];E+=s*(cdf**N-prev**N)}return E}
const p=L=>({11:1.45,16:2.05,21:3.2})[L]*0.5/(1+0.5*(L-1)),R={11:1.2,16:1.3,21:1.3};
for(const [L,d] of [[11,'hard'],[16,'hard'],[21,'hard'],[21,'medium'],[21,'nightmare']]){const st=bestOf(mix(d),3);console.log('Lv',L,d,'best of 3 mod star',st.toFixed(2),'skill pts',(100*0.5*st*p(L)*R[L]).toFixed(1))}
