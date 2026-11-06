import { readFileSync, existsSync } from 'node:fs';
const key = JSON.parse(readFileSync('raw/key.json','utf8')); const idx = {}; key.forEach(k=>idx[k.id]=k);
const cells = {}; const add = (name, hit, conf) => { const c = cells[name] ??= { n:0, hits:0, both:0, conf:0 }; c.n++; c.hits+=hit; c.both+=hit===2; c.conf+=conf; };
for (let k=1;k<=4;k++) { const f=`raw/outR${k}.json`; if (!existsSync(f)) { console.log('missing',f); continue; }
  const g = JSON.parse(readFileSync(f,'utf8'));
  for (const [n,v] of Object.entries(g)) { const it=idx[+n]; const hit=v.guess.filter(t=>it.ans.includes(t)).length;
    add('arm '+it.arm, hit, v.conf); add('style '+it.style, hit, v.conf); add(`arm ${it.arm} / ${it.style}`, hit, v.conf); } }
console.log('cell                      n  mean-hits(of 2)  both  conf    (chance 0.33)');
for (const k of Object.keys(cells).sort()) { const c=cells[k]; console.log(k.padEnd(26), String(c.n).padStart(2), (c.hits/c.n).toFixed(2).padStart(8), String(c.both).padStart(8), (c.conf/c.n).toFixed(1).padStart(6)); }
