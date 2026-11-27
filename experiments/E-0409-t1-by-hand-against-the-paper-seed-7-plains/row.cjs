// one log row from a save: week, levels, gold, stock, Morale, Prestige
const fs=require('fs');const s=JSON.parse(fs.readFileSync(process.argv[2]||'v5/.tmp-play/main.json'));
const st=s.stock||{};const r=x=>Math.round((x||0)*10)/10;
const goods=['vegetables','water','wood','linen','herbs','clay','stone','flax','hides','smokeleaf','sand'];
const m=s.roster.mercs.filter(x=>!x.thrall);
const h=s.history.at(-1)||{};
console.log(`wk ${s.week} ph ${s.phase} | Lv ${m.map(x=>x.level).join('/')} | mercs ${m.length} thr ${s.roster.mercs.length-m.length} | gold ${s.gold} | P ${h.prestigeHeld}/${h.prestigeInUse} | morale ${m.map(x=>r(x.morale)).join('/')} | `+goods.map(g=>`${g} ${r(st[g])}`).join(' ')+` | other ${Object.entries(st).filter(([k,v])=>!goods.includes(k)&&v>0.05).map(([k,v])=>k+' '+r(v)).join(' ')}`);
