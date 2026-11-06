import { readFileSync, existsSync } from 'node:fs';
const key = JSON.parse(readFileSync('raw/key3.json','utf8'));
const NORM = { 'Counterfeit (a forged document, seal or relic copy)':'counterfeit', Sculpture:'sculpture', Painting:'painting', Book:'book' };
const cells = {}, media = {};
for (let r=1;r<=4;r++) { const f=`raw/outV${r}.json`; if(!existsSync(f)){console.log('missing',f);continue;} const g=JSON.parse(readFileSync(f,'utf8'));
  for (const k of key.filter(k=>k.reader===r)) { const v=g[String(k.id)]; if(!v) continue;
    const t=(NORM[v.type]??v.type.toLowerCase())===k.type?1:0, e=v.element===k.element?1:0, s=v.style===k.style?1:0;
    const add=(m,name)=>{ const c=m[name]??={n:0,t:0,e:0,s:0,all:0,conf:0}; c.n++;c.t+=t;c.e+=e;c.s+=s;c.all+=(t&&e&&s);c.conf+=v.conf; };
    add(cells,{w1:'wide plain',m:'wide multi-style',w3:'wide cryptic'}[k.variant]);
    if (k.variant==='m') add(media,k.media); } }
const show=(m)=>{ console.log('set'.padEnd(52),'n  type  elem  style  all  conf'); for (const [n,c] of Object.entries(m).sort()) console.log(n.padEnd(52),String(c.n).padStart(2),(c.t/c.n).toFixed(2).padStart(6),(c.e/c.n).toFixed(2).padStart(5),(c.s/c.n).toFixed(2).padStart(6),String(c.all).padStart(4),(c.conf/c.n).toFixed(1).padStart(5)); };
show(cells); console.log(); show(media);
