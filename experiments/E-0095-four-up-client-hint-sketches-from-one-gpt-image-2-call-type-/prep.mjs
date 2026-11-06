import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { ELEMENTS, STYLES } from './lab4.mjs';
const S = JSON.parse(readFileSync('raw/sheets.json','utf8')), G = JSON.parse(readFileSync('raw/singles.json','utf8'));
const items = [];
for (const s of S) s.panels.forEach((p,k)=>items.push({ arm:'up', call:s.call, k, ...p, file:`raw/panels/up-${s.call}-${k}.jpg` }));
for (const g of G) items.push({ arm:'one', call:g.call, k:g.k, type:g.type, element:g.element, style:g.style, file:`raw/singles/single-${g.call}-${g.k}.jpg` });
let sd = 2024; const rnd = () => (sd = (sd*1103515245+12345) & 0x7fffffff)/0x7fffffff;
items.sort(()=>rnd()-0.5);
const TYPES = ['Sculpture','Painting','Book','Map','Counterfeit (a forged document, seal or relic copy)','Weapon','Armor or clothes','Furniture','Trinket or jewellery'];
const head = `You are playing a guessing game for a fantasy mercenary game. Each ITEM is a client's rough hint sketch for something the player must make. For EVERY item answer three things:\n1. type: exactly one of ${TYPES.map(t=>'"'+t+'"').join(', ')}\n2. element: exactly one of ${ELEMENTS.join(', ')} ("Physical" means no magic element)\n3. style: exactly one of ${STYLES.join(', ')}\nAlso give conf 1-5 for the whole answer. Judge only from the image. Open ONLY the image files listed in your file, with the Read tool; do not open, list or search any other file or directory. Answer as a JSON object mapping item number to {"type":..,"element":..,"style":..,"conf":n}. Write the JSON to the output path you were given, then reply with just "done".\n\n`;
const key = [];
for (let r=0;r<4;r++) {
  const chunk = items.slice(r*25,(r+1)*25); let md = head;
  chunk.forEach((x,i)=>{ const f=`raw/blind/q${r+1}-${String(i+1).padStart(2,'0')}.jpg`; copyFileSync(x.file,f); md += `### ITEM ${i+1}\nImage file: ${process.cwd()}/${f}\n\n`; key.push({ reader:r+1, id:i+1, arm:x.arm, call:x.call, k:x.k, type:x.type, element:x.element, style:x.style }); });
  writeFileSync(`raw/Q${r+1}.md`, md);
}
writeFileSync('raw/key.json', JSON.stringify(key,null,1));
console.log(items.length, 'items');
