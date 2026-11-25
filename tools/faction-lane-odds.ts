// The Factions page's value-lane odds (D-1103 points 426-427): each loot lean's first-draw shares at the value steps 40 / 160 / 640, from the
// general loot table (P.loot.rows) with a faction's settings: its raise and Skill XP rows (specific forms, weight 3), its loot lean (weight 3, Items and Goods 5 (D-1103 point 428);
// gold's chance as a weight of 3). Run: cd v5 && npx tsx ../tools/faction-lane-odds.ts
import { P } from '../v5/src/engine/params';
import { lootTable, difficultyOdds, goldChance, itemValue, itemStars, unitTicketValue, RARITY } from '../v5/src/engine/loot/table';
const steps = [ { fav: 40, d: 'medium', wp: 9, lvl: 11 }, { fav: 160, d: 'hard', wp: 18.7, lvl: 16 }, { fav: 640, d: 'nightmare', wp: 38.5, lvl: 21 } ];
const leans = ['Recruit ticket','Gold','Items','Goods','none','Lootbox','XP items','Material ticket','Captive ticket'];
const ITEMROWS = ['raise','addSkill','heal','attrTrade','rerollAttack','annul'];
const goodsOk = (t:number, lvl:number) => t <= (P.quest.tierStart.filter((l:number)=>lvl>=l).length||1) + 1;
function fits(o:any, price:number, left:number){ if(o.thing==='gold'||o.thing==='material'||o.thing==='box'||o.thing==='goods') return true;
  if(o.thing==='recruit'||o.thing==='captive') return unitTicketValue(o.star)*price<=left;
  const it = o.budgetStar ? { ...o.item, star: itemStars(o.item.kind,o.item.form)[0] } : o.item; return itemValue(it)*price<=left; }
const out:any = {};
for (const lean of leans) { out[lean] = {};
 for (const st of steps) {
  const B = 8*st.wp*P.base.wpToGold;
  // faction rows: split specific forms into its own rows
  const rows:any[] = [];
  for (const r of lootTable()) {
    if (r.row==='raise'||r.row==='skillXp') {
      const spec:any={}, rest:any={};
      for (const [t,os] of Object.entries(r.cells)) { const s=(os as any[]).filter(o=>o.item?.form==='specific'), g=(os as any[]).filter(o=>o.item?.form!=='specific'); if(s.length) spec[t]=s; if(g.length) rest[t]=g; }
      rows.push({ ...r, row: r.row==='raise'?'itsRaise':'itsXp', cells: spec, w: 3 });
      rows.push({ ...r, cells: rest, w: r.weight });
    } else rows.push({ ...r, w: r.weight });
  }
  for (const r of rows) {
    if (lean==='Recruit ticket'&&r.row==='recruit') r.w=3; if (lean==='Captive ticket'&&r.row==='captive') r.w=3;
    if (lean==='Material ticket'&&r.row==='material') r.w=3; if (lean==='Lootbox'&&r.row==='box') r.w=3; if (lean==='Goods'&&r.row==='goods') r.w=5;
    if (lean==='XP items'&&r.row==='skillXp') r.w=3; if (lean==='Items'&&ITEMROWS.includes(r.row)) r.w=5;
  }
  const g0 = goldChance(st.d), g = lean==='Gold' ? 3*g0/(1+2*g0) : g0;
  const odds = difficultyOdds(st.d); const share:any = { gold: g };
  for (let t0=0;t0<RARITY.length;t0++){ const p=(odds[t0]??0)*(1-g); if(!p) continue;
    for (let t=t0;t>=0;t--){ const c=rows.map(r=>({r,os:(r.cells[t]??[]).filter((o:any)=>(o.thing!=='goods'||goodsOk(o.goodsTier,st.lvl))&&fits(o,r.price,B))})).filter(x=>x.os.length);
      if(!c.length||(c.length===1&&c[0].r.row==='box')) { if(t===0) share.gold+=p; continue; }
      const W=c.reduce((a,x)=>a+x.r.w,0); for(const x of c) share[x.r.row]=(share[x.r.row]??0)+p*x.r.w/W; break; } }
  out[lean][st.fav] = Object.fromEntries(Object.entries(share).map(([k,v])=>[k,+(100*(v as number)).toFixed(1)]));
 } }
console.log(JSON.stringify(out));
