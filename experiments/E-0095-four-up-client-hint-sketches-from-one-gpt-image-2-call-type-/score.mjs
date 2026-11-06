import { readFileSync } from 'node:fs';
const key = JSON.parse(readFileSync('raw/key.json','utf8'));
const NORM = { 'Counterfeit (a forged document, seal or relic copy)':'counterfeit', Sculpture:'sculpture', Painting:'painting', Book:'book' };
const cells = {}, per = { type:{}, element:{}, style:{} };
const add = (name, t, e, s) => { const c = cells[name] ??= { n:0, t:0, e:0, s:0, all:0 }; c.n++; c.t+=t; c.e+=e; c.s+=s; c.all+=(t&&e&&s); };
for (let r=1;r<=4;r++) { const g = JSON.parse(readFileSync(`raw/outQ${r}.json`,'utf8'));
  for (const k of key.filter(k=>k.reader===r)) { const v = g[String(k.id)]; if (!v) continue;
    const t = (NORM[v.type]??v.type.toLowerCase())===k.type ? 1:0, e = v.element===k.element?1:0, s = v.style===k.style?1:0;
    add('arm '+k.arm, t,e,s); if (k.arm==='up') add('4up '+k.type, t,e,s);
    if (k.call<8) add('same-combos '+k.arm, t,e,s);
    for (const [f,ok,val] of [['type',t,k.type],['element',e,k.element],['style',s,k.style]]) { if (k.arm==='up') { const c = per[f][val] ??= [0,0]; c[0]+=ok; c[1]++; } } } }
console.log('cell                n  type   element  style   all-three   (chance: type ~0.25 among the 4 real, 1/9 raw; element .17; style .09)');
for (const [n,c] of Object.entries(cells).sort()) console.log(n.padEnd(20), String(c.n).padStart(3), (c.t/c.n).toFixed(2).padStart(6), (c.e/c.n).toFixed(2).padStart(8), (c.s/c.n).toFixed(2).padStart(7), String(c.all).padStart(7));
for (const f of ['element','style']) { console.log('\nper '+f+' (four-up, correct/total):'); console.log(Object.entries(per[f]).map(([k,v])=>`${k} ${v[0]}/${v[1]}`).join('  ')); }
