// The nine factions out of v5's own file -> raw/factions.json. node data.cjs
const fs=require('fs'),R=__dirname+'/../../',t=fs.readFileSync(R+'v5/src/engine/data/factions.ts','utf8');
const a=t.indexOf('= [',t.indexOf('const ROWS'))+2,b=t.indexOf('\n];',a)+2,rows=eval(t.slice(a,b));
const led=JSON.parse(fs.readFileSync(R+'v5/src/engine/data/ledger.json')).goods;
for(const f of rows){f.goods={1:[],2:[],3:[],4:[]};for(const g of led)if(!g.notMade&&g.sources.some(x=>f.goodsFrom.includes(x.building)))f.goods[g.tier].push(g.name)}
fs.writeFileSync(__dirname+'/raw/factions.json',JSON.stringify(rows,null,1));console.log(rows.length,rows.map(f=>f.id+' '+Object.values(f.goods).map(x=>x.join('/')).join(' | ')).join('\n'));
