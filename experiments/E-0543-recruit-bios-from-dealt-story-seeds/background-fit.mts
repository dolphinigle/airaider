import { newGame } from '/home/irvan/airaider/4/v5/src/engine/index';
import { newMerc } from '/home/irvan/airaider/4/v5/src/engine/roster/index';
import { BACKGROUNDS } from '/home/irvan/airaider/4/v5/src/engine/data/content';
const s = newGame({ seed: 3 }); let n=0,top=0,any=0; const per:Record<string,[number,number]>={};
for (let i=0;i<4000;i++){ const m=newMerc(s,{}); const b=m.traits.find(t=>t.kind==='background')!.name, sk=Object.entries(m.skills).filter(([k,v])=>v!.star>1 || m.battle.length&&false).sort((a,b)=>b[1]!.star-a[1]!.star).map(x=>x[0]); if(!sk.length) continue; n++;
 const fit=BACKGROUNDS[b]!; const t=fit.includes(sk[0] as never); if(t) top++; if(sk.some(k=>fit.includes(k as never))) any++; const p=per[sk[0]!]??=[0,0]; p[0]++; if(t)p[1]++; }
console.log({n, topFits:(top/n).toFixed(3), anyFits:(any/n).toFixed(3)}); console.log(Object.entries(per).map(([k,v])=>`${k} ${v[0]} ${(100*v[1]/v[0]).toFixed(0)}%`).join(' | '));
const c:Record<string,string[]>={}; for(const [b,ks] of Object.entries(BACKGROUNDS)) for(const k of ks)(c[k]??=[]).push(b); for(const k of Object.keys(c)) console.log(k,c[k]!.length,c[k]!.join(', '));
