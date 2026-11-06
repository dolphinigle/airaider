import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { ELEMENTS, STYLES } from './lab4.mjs';
const T = JSON.parse(readFileSync('raw/tiers.json','utf8'));
const items = []; for (const s of T) s.panels.forEach((p,k)=>items.push({ tier:s.tier, call:s.call, k, ...p, file:`raw/tpanels/t${s.tier}-${s.call}-${k}.jpg` }));
let sd = 77; const rnd = () => (sd = (sd*1103515245+12345) & 0x7fffffff)/0x7fffffff; items.sort(()=>rnd()-0.5);
const TYPES = ['Sculpture','Painting','Book','Map','Counterfeit (a forged document, seal or relic copy)','Weapon','Armor or clothes','Furniture','Trinket or jewellery'];
const head = `You are playing a guessing game for a fantasy mercenary game. Each ITEM is a client's rough hint sketch for something the player must make. For EVERY item answer three things:\n1. type: exactly one of ${TYPES.map(t=>'"'+t+'"').join(', ')}\n2. element: exactly one of ${ELEMENTS.join(', ')} ("Physical" means no magic element)\n3. style: exactly one of ${STYLES.join(', ')}\nAlso give conf 1-5 for the whole answer. Judge only from the image. Open ONLY the image files listed in your file, with the Read tool; do not open, list or search any other file or directory. Answer as a JSON object mapping item number to {"type":..,"element":..,"style":..,"conf":n}. Write the JSON to the output path you were given, then reply with just "done".\n\n`;
const key = [];
for (let r=0;r<2;r++) { let md = head; items.slice(r*16,(r+1)*16).forEach((x,i)=>{ const f=`raw/blind/u${r+1}-${String(i+1).padStart(2,'0')}.jpg`; copyFileSync(x.file,f); md += `### ITEM ${i+1}\nImage file: ${process.cwd()}/${f}\n\n`; key.push({ reader:r+1, id:i+1, tier:x.tier, type:x.type, element:x.element, style:x.style }); }); writeFileSync(`raw/U${r+1}.md`, md); }
writeFileSync('raw/key2.json', JSON.stringify(key,null,1));
