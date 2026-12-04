const base=[38.099,22.698,15.3,11.5,6.046,3.948,1.427,0.572,0.303,0.03,0.0095,0.0064,0.0005];
const WORDS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11,12]];
function tierOdds(cap,ir){const top=cap;const words=WORDS.map(ts=>ts.filter(t=>t<=top)).filter(ts=>ts.length);
 const raw=words.map(ts=>ts.reduce((a,t)=>a+base[t],0)),total=raw.reduce((a,x)=>a+x,0);
 const w=raw.map((x,i)=>i===0?0:x/total*(1+ir));w[0]=1-w.slice(1).reduce((a,x)=>a+x,0);
 const pools=[];for(const x of w){pools.push({sum:x,n:1});while(pools.length>1&&pools.at(-2).sum/pools.at(-2).n<pools.at(-1).sum/pools.at(-1).n){const b=pools.pop();pools.at(-1).sum+=b.sum;pools.at(-1).n+=b.n}}
 const wp=pools.flatMap(p=>Array(p.n).fill(p.sum/p.n));const out=base.map(()=>0);
 words.forEach((ts,i)=>{const s=ts.reduce((a,t)=>a+base[t],0);for(const t of ts)out[t]=wp[i]*base[t]/s});return out}
const boxIr=v=>Math.pow(51,(v-1)/4)-1;
const capOf=v=>[3,5,7,9,12][v-1];
export {tierOdds,boxIr,capOf,base};
// the fitting skill mod's star on a relic of star S, Value V (shift 0: tier = 2(star-1))
const stars=[1,1.5,2,2.5,3,3.5,4,4.5,5];
function modStar(S,V,shift=0){const o=tierOdds(capOf(V),boxIr(V));let W=0,M=0,dist={};
 for(const s of stars){if(s>S)continue;const t=2*(s-1)+shift;if(t>capOf(V))continue;const w=o[t];W+=w;M+=w*s;dist[s]=w}
 for(const s in dist)dist[s]=+(100*dist[s]/W).toFixed(1);return {mean:+(M/W).toFixed(2),dist}}
for(const [L,S,V] of [[11,1,3],[16,3,3],[16,3,4],[21,5,4],[21,5,5]]) console.log("Lv",L,"relic",S+"★","V"+V,JSON.stringify(modStar(S,V)));
function bestOf(S,V,N){const o=tierOdds(capOf(V),boxIr(V));const ps=[];let W=0;for(const s of stars){if(s>S)continue;const t=2*(s-1);if(t>capOf(V))continue;ps.push([s,o[t]]);W+=o[t]}
 let cdf=0,E=0;for(const [s,w] of ps){const prev=cdf;cdf+=w/W;E+=s*(cdf**N-prev**N)}return +E.toFixed(2)}
const p=L=>({11:1.45,16:2.05,21:3.1})[L]*0.5/(1+0.5*(L-1)), R={11:1.2,16:1.3,21:1.3};
for(const [L,S,V] of [[16,3,3],[21,5,4],[21,5,5]]) for(const N of [1,2,3,4]){const st=bestOf(S,V,N);console.log("Lv",L,S+"★ V"+V,"best of",N,"star",st,"skill pts",(100*0.5*st*p(L)*R[L]).toFixed(1),"bld pts(6%/star of own work = E0*..)")}
