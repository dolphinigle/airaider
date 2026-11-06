import { readFileSync, existsSync } from 'node:fs';
const key = JSON.parse(readFileSync('raw/key2.json','utf8'));
const NORM = { 'Counterfeit (a forged document, seal or relic copy)':'counterfeit', Sculpture:'sculpture', Painting:'painting', Book:'book' };
const cells = {};
for (let r=1;r<=2;r++) { const f=`raw/outU${r}.json`; if(!existsSync(f)){console.log('missing',f);continue;} const g=JSON.parse(readFileSync(f,'utf8'));
  for (const k of key.filter(k=>k.reader===r)) { const v=g[String(k.id)]; if(!v) continue;
    const t=(NORM[v.type]??v.type.toLowerCase())===k.type?1:0, e=v.element===k.element?1:0, s=v.style===k.style?1:0;
    const c=cells['tier '+k.tier]??={n:0,t:0,e:0,s:0,all:0,conf:0}; c.n++;c.t+=t;c.e+=e;c.s+=s;c.all+=(t&&e&&s);c.conf+=v.conf; } }
console.log('tier       n  type  element  style  all-three  conf');
for (const [n,c] of Object.entries(cells).sort()) console.log(n.padEnd(8),String(c.n).padStart(3),(c.t/c.n).toFixed(2).padStart(6),(c.e/c.n).toFixed(2).padStart(8),(c.s/c.n).toFixed(2).padStart(7),String(c.all).padStart(7),(c.conf/c.n).toFixed(1).padStart(7));
