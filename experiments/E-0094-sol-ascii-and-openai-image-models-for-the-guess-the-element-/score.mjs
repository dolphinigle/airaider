import { readFileSync, existsSync } from 'node:fs';
const key = JSON.parse(readFileSync('raw/key.json','utf8'));
console.log('kind/style        n  mean-hits(of 2)  both   (chance 0.33)');
for (const kind of ['sol','mini','img2']) { const f=`raw/outG-${kind}.json`; if (!existsSync(f)) { console.log('missing',kind); continue; }
  const g = JSON.parse(readFileSync(f,'utf8')); const cells = {};
  for (const k of key[kind]) { const v=g[String(k.id)]; if(!v) continue; const hit=v.guess.filter(t=>k.ans.includes(t)).length;
    for (const name of [kind, kind+' '+k.style]) { const c=cells[name]??={n:0,h:0,b:0}; c.n++; c.h+=hit; c.b+=hit===2; } }
  for (const [n,c] of Object.entries(cells)) console.log(n.padEnd(16), String(c.n).padStart(2), (c.h/c.n).toFixed(2).padStart(8), String(c.b).padStart(7)); }
