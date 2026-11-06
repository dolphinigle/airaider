import { readFileSync, writeFileSync } from 'node:fs';
import { VOCAB } from './lab2.mjs';
const r = JSON.parse(readFileSync('raw/sketches.json','utf8'));
let s = 4242; const rnd = () => (s = (s*1103515245+12345) & 0x7fffffff) / 0x7fffffff;
const ids = r.map((_,i)=>i).sort(()=>rnd()-0.5);
const stats = { n:r.length, nonAscii:0, wide:0, tall:0, avgTok:Math.round(r.reduce((a,x)=>a+x.tout,0)/r.length) };
for (const x of r) { const L=x.sketch.split('\n'); if (/[^\x20-\x7E\n]/.test(x.sketch)) stats.nonAscii++; if (Math.max(...L.map(l=>l.length))>64) stats.wide++; if (L.length>26) stats.tall++; }
console.log(JSON.stringify(stats));
writeFileSync('raw/key.json', JSON.stringify(ids.map((i,n)=>({ id:n+1, pi:r[i].pi, arm:r[i].arm, style:r[i].style, ans:r[i].pair })),null,1));
const head = `You are playing a guessing game for a fantasy mercenary game. Each ITEM below is a client's ASCII sketch for a painting. The client's real wish is exactly TWO themes chosen from this list of 12:\n${VOCAB.join(', ')}.\nThe picture may show a theme literally or only by association. For EVERY item, give your best guess: the two themes in order of confidence (no repeats) and a confidence 1-5. Judge only from what is shown; do not look at any other file. Answer as a JSON object mapping item number to {"guess":[t1,t2],"conf":n}. Write the JSON to the output path you were given, then reply with just "done".\n\n`;
const body = ids.map((i,n)=>`### ITEM ${n+1}\n\`\`\`\n${r[i].sketch}\n\`\`\`\n`);
for (let k=0;k<4;k++) writeFileSync(`raw/R${k+1}.md`, head+body.slice(k*18,(k+1)*18).join('\n'));
