import {base,tierOdds,boxIr,capOf} from './paper.mjs';
const WORDS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11,12]];
const ODDS={easy:[90,10,0,0,0,0],medium:[44.5,44.5,10,1,0,0],hard:[31.3,31.3,31.4,5,1,0],nightmare:[29,29,28.9,10,3,0.1]};
// tier -> stars (even split): the designer's 4★ Rare+, 5★ Legendary; one tier a whole star from Uncommon
export const TSTARS={2:[1,1.5],3:[2,2.5],4:[3,3.5],5:[4],6:[4.5],7:[4.5],8:[5],9:[5],10:[5],11:[5],12:[5]};
function wordTiers(w){const out=base.map(()=>0),tot=w.reduce((a,x)=>a+x,0);WORDS.forEach((ts,i)=>{const s=ts.reduce((a,t)=>a+base[t],0);for(const t of ts)out[t]=w[i]/tot*base[t]/s});return out}
export function relicStars2(d){const t=wordTiers(ODDS[d]);const st={};let T=0;for(let k=2;k<13;k++){if(!t[k])continue;for(const s of TSTARS[k])st[s]=(st[s]||0)+t[k]/TSTARS[k].length;T+=t[k]}for(const s in st)st[s]/=T;return st}
const stars=[1,1.5,2,2.5,3,3.5,4,4.5,5];
for(const d in ODDS){const st=relicStars2(d);console.log(d,stars.filter(s=>st[s]).map(s=>s+':'+(100*st[s]).toFixed(1)).join(' '),'mean',stars.reduce((a,s)=>a+(st[s]||0)*s,0).toFixed(2))}
function modDist(S,V){const o=tierOdds(capOf(V),boxIr(V));const ps={};let W=0;for(const s of stars){if(s>S)continue;const t=2*(s-1);if(t>capOf(V))continue;ps[s]=o[t];W+=o[t]}for(const s in ps)ps[s]/=W;return ps}
function mix(d,V){const rs=relicStars2(d),out={};for(const S in rs){const md=modDist(+S,V);for(const s in md)out[s]=(out[s]||0)+rs[S]*md[s]}return out}
function bestOf(dist,N){let cdf=0,E=0;for(const s of stars){if(!dist[s])continue;const prev=cdf;cdf+=dist[s];E+=s*(cdf**N-prev**N)}return E}
const p=L=>({11:1.45,16:2.05,21:3.2})[L]*0.5/(1+0.5*(L-1)),R={11:1.2,16:1.3,21:1.3};
for(const [L,d,V] of [[11,'hard',2],[16,'hard',3],[21,'hard',4],[21,'medium',4],[21,'nightmare',4]]){const st=bestOf(mix(d,V),3);console.log('Lv',L,d,'V'+V,'best of 3 mod star',st.toFixed(2),'skill pts',(100*0.5*st*p(L)*R[L]).toFixed(1),'bld pts',(6*st*R[L]).toFixed(1))}
