import {tierOdds,boxIr,capOf,base} from './paper.mjs';
const WORDS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11,12]];
const ODDS={easy:[90,10,0,0,0,0],medium:[44.5,44.5,10,1,0,0],hard:[31.3,31.3,31.4,5,1,0],nightmare:[29,29,28.9,10,3,0.1]};
function wordTiers(w){const out=base.map(()=>0),tot=w.reduce((a,x)=>a+x,0);WORDS.forEach((ts,i)=>{const s=ts.reduce((a,t)=>a+base[t],0);for(const t of ts)out[t]=w[i]/tot*base[t]/s});return out}
export function relicStars(d){const t=wordTiers(ODDS[d]);const st={};let T=0;for(let k=2;k<13;k++){if(!t[k])continue;const s=Math.min(5,k/2);st[s]=(st[s]||0)+t[k];T+=t[k]}for(const s in st)st[s]/=T;return st}
for(const d in ODDS)console.log(d,JSON.stringify(Object.fromEntries(Object.entries(relicStars(d)).map(([s,p])=>[s,+(100*p).toFixed(1)]))));
// fitting skill mod star cdf on relic S,V
const stars=[1,1.5,2,2.5,3,3.5,4,4.5,5];
function modDist(S,V){const o=tierOdds(capOf(V),boxIr(V));const ps={};let W=0;for(const s of stars){if(s>S)continue;const t=2*(s-1);if(t>capOf(V))continue;ps[s]=o[t];W+=o[t]}for(const s in ps)ps[s]/=W;return ps}
function mix(d,V){const rs=relicStars(d),out={};for(const S in rs){const md=modDist(+S,V);for(const s in md)out[s]=(out[s]||0)+rs[S]*md[s]}return out}
function bestOf(dist,N){let cdf=0,E=0;for(const s of stars){if(!dist[s])continue;const prev=cdf;cdf+=dist[s];E+=s*(cdf**N-prev**N)}return E}
const p=L=>({11:1.45,16:2.05,21:3.1})[L]*0.5/(1+0.5*(L-1)),R={11:1.2,16:1.3,21:1.3};
for(const [L,d,V] of [[11,'hard',2],[11,'medium',2],[16,'medium',3],[16,'hard',3],[21,'medium',4],[21,'hard',4],[21,'nightmare',4]])for(const N of [1,3]){const st=bestOf(mix(d,V),N);console.log('Lv',L,d,'V'+V,'best of',N,'star',st.toFixed(2),'skill pts',(100*0.5*st*p(L)*R[L]).toFixed(1))}
