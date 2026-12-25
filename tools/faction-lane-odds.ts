// The Factions page's value-lane odds (D-1103 points 426-427): each loot lean's first-draw shares at the value steps 40 / 160 / 640, from the
// general loot table (P.loot.rows) with a faction's settings: its raise and Skill XP rows (specific forms) and its loot lean, every faction lean weighing 5 (D-1103 point 429;
// gold's chance as a weight of 5). Run: cd v5 && npx tsx ../tools/faction-lane-odds.ts
import { P } from '../v5/src/engine/params';
import { lootTable, factionOnlyRows, difficultyOdds, goldChance, itemValue, itemStars, unitTicketValue, RARITY } from '../v5/src/engine/loot/table';
const steps = P.factions.value.map((v: any) => ({ fav: v.step, d: v.difficulty, wp: v.wp, lvl: v.level })); // D-1128: the built rows (one Embassy worker's WP at the row)
const leans = ['Recruit ticket','Gold','Items','Goods','none','Lootbox','XP items','Relic ticket','Captive ticket'];
const LEANROWS: Record<string, string[]> = { 'Recruit ticket': ['recruit'], 'Captive ticket': ['captive'], 'Relic ticket': ['relic'], Lootbox: ['box'], Goods: ['goods'], 'XP items': ['skillXp','anyXp'], Items: ['raise','raiseAny','raiseVolatile','addCraft','addMartial','addVolatile','heal','attrTrade','rerollAttack','annul'] };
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
  // D-1122: the specific forms left the general table; the faction's own rows (P.factions.lootRows, half a tier lower by point 399) weigh 5
  for (const r of lootTable()) rows.push({ ...r, w: r.weight });
  for (const r of factionOnlyRows()) rows.push({ ...r, w: r.weight });
  for (const r of rows) {
    if (LEANROWS[lean]?.includes(r.row)) r.w = 5 * Math.max(1, r.w); // D-1103 point 2454: x5 its own weight, never under it
  }
  const g0 = goldChance(st.d), g = lean==='Gold' ? 5*g0/(1+4*g0) : g0;
  const odds = difficultyOdds(st.d); const share:any = { gold: g };
  for (let t0=0;t0<RARITY.length;t0++){ const p=(odds[t0]??0)*(1-g); if(!p) continue;
    for (let t=t0;t>=0;t--){ const c=rows.map(r=>({r,os:(r.cells[t]??[]).filter((o:any)=>(o.thing!=='goods'||goodsOk(o.goodsTier,st.lvl))&&fits(o,r.price,B))})).filter(x=>x.os.length);
      if(!c.length||(c.length===1&&c[0].r.row==='box')) { if(t===0) share.gold+=p; continue; }
      const W=c.reduce((a,x)=>a+x.r.w,0); for(const x of c) share[x.r.row]=(share[x.r.row]??0)+p*x.r.w/W; break; } }
  out[lean][st.fav] = Object.fromEntries(Object.entries(share).map(([k,v])=>[k,+(100*(v as number)).toFixed(1)]));
 } }
console.log(JSON.stringify(out));
