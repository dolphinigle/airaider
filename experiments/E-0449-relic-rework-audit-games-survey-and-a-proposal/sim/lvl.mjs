import {base,boxIr} from './paper.mjs';
const WORDS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11,12]];
const ODDS={easy:[90,10,0,0,0,0],medium:[44.5,44.5,10,1,0,0],hard:[31.3,31.3,31.4,5,1,0],nightmare:[29,29,28.9,10,3,0.1]};
// the loot engine's IR step (tierOdds) applied to a difficulty's word odds: words above Common x(1+ir), Common the rest, pool-adjacent averaging; capped at the difficulty's top word
function irWords(w0,ir){const top=w0.reduce((a,x,i)=>x>0?i:a,0);const raw=w0.slice(0,top+1),tot=raw.reduce((a,x)=>a+x,0);
 const w=raw.map((x,i)=>i===0?0:x/tot*(1+ir));w[0]=1-w.slice(1).reduce((a,x)=>a+x,0);
 const pools=[];for(const x of w){pools.push({s:x,n:1});while(pools.length>1&&pools.at(-2).s/pools.at(-2).n<pools.at(-1).s/pools.at(-1).n){const b=pools.pop();pools.at(-1).s+=b.s;pools.at(-1).n+=b.n}}
 return pools.flatMap(p=>Array(p.n).fill(p.s/p.n))}
function relicStars(d,ir){const w=irWords(ODDS[d],ir),t=base.map(()=>0);WORDS.forEach((ts,i)=>{if(i>=w.length)return;const s=ts.reduce((a,x)=>a+base[x],0);for(const x of ts)t[x]=w[i]*base[x]/s});
 const st={};let T=0;for(let k=2;k<13;k++){if(!t[k])continue;const s=Math.min(5,k/2);st[s]=(st[s]||0)+t[k];T+=t[k]}for(const s in st)st[s]=+(100*st[s]/T).toFixed(1);return st}
const lvStar=L=>{for(const s of [1,1.5,2,2.5,3,3.5,4,4.5,5])if(Math.max(5,Math.round(4*s+1))>=L||s===5)return s};
for(const L of [1,6,11,16,21]){const ls=lvStar(L);for(const d of ['medium','hard','nightmare']){const st=relicStars(d,boxIr(ls));const m=Object.entries(st).reduce((a,[s,p])=>a+s*p/100,0);console.log('Lv',L,'('+ls+'★)',d,'mean',m.toFixed(2),JSON.stringify(st))}}
