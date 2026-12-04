import {tierOdds,boxIr,capOf} from './paper.mjs';
import {relicStars} from './real.mjs';
const stars=[1,1.5,2,2.5,3,3.5,4,4.5,5],ODDS={1:[85,15,0],1.5:[72,25,3],2:[60,33,7],2.5:[47,42,11],3:[35,50,15],3.5:[27,50,23],4:[20,50,30],4.5:[15,45,40],5:[10,40,50]};
function modDist(S,V){const o=tierOdds(capOf(V),boxIr(V));const ps={};let W=0;for(const s of stars){if(s>S)continue;const t=2*(s-1);if(t>capOf(V))continue;ps[s]=o[t];W+=o[t]}for(const s in ps)ps[s]/=W;return ps}
// star of the fitting mod given it is on the relic: with prob 1/n it is the guaranteed slot (star = min(S, Value's top)), else normal draw
function fitDist(S,V,guar){const md=modDist(S,V),top=Math.max(...Object.keys(md).map(Number));const o=ODDS[S];let pg=0,pn=0;[1,2,3].forEach((n,i)=>{const w=o[i]/100*n;pg+=w/n;pn+=w*(n-1)/n});const T=pg+pn;const out={};
 for(const s in md)out[s]=(guar?pn/T:1)*md[s];if(guar)out[top]=(out[top]||0)+pg/T;return out}
function mix(d,V,g){const rs=relicStars(d),out={};for(const S in rs){const md=fitDist(+S,V,g);for(const s in md)out[s]=(out[s]||0)+rs[S]*md[s]}return out}
function bestOf(dist,N){let cdf=0,E=0;for(const s of stars){if(!dist[s])continue;const prev=cdf;cdf+=dist[s];E+=s*(cdf**N-prev**N)}return E}
const p=L=>({11:1.45,16:2.05,21:3.1})[L]*0.5/(1+0.5*(L-1)),R={11:1.2,16:1.3,21:1.3};
for(const [L,d,V] of [[11,'hard',2],[16,'hard',3],[21,'hard',4]])for(const g of [false,true]){const st=bestOf(mix(d,V,g),3);console.log('Lv',L,d,g?'guarantee':'today','best of 3 star',st.toFixed(2),'pts',(100*0.5*st*p(L)*R[L]).toFixed(1))}
