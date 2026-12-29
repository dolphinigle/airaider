import fs from 'node:fs';
const E:any = await import('/mnt/work/airaider/5/v5/src/engine/index.ts');
const T:any = await import('/mnt/work/airaider/5/v5/src/engine/base/tree.ts');
const W:any = await import('/mnt/work/airaider/5/v5/src/engine/base/wp.ts');
const L = JSON.parse(fs.readFileSync('/mnt/work/airaider/5/v5/src/engine/data/ledger.json','utf8'));
const B = (await import('/mnt/work/airaider/5/v5/src/engine/data/index.ts') as any).BUILDINGS; const GG=(await import('/mnt/work/airaider/5/v5/src/engine/data/index.ts') as any).GOODS;
const out:any = {buildMaterials:L.buildMaterials, materialLines:L.materialLines, notMade:L.notMade, goods:{}};
const s = E.newGame ? E.newGame({seed:1}) : null;
for (const g of Object.keys(GG)) { const i = E.goodInfo(s,g); const tog:any[]=[]; for (const bn of Object.keys(B)) for (const n of T.treeOf(bn)) if (n.kind==='toggle'&&!n.item&&n.consumes?.includes(g)) tog.push({b:bn,l:n.label,t:n.tier,pct:Math.round(W.toggleShown(n.tier)*100)});
 out.goods[g]={tier:i.tier,value:i.value,raw:i.raw,makers:i.makers.map((m:any)=>[m.building,m.gathered,m.inputs]),users:i.users.map((u:any)=>[u.kind,u.label,u.building,u.need]),tog}; }
fs.writeFileSync(process.argv[2],JSON.stringify(out)); 
