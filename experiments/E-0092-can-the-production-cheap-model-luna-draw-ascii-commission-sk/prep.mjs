import { readFileSync, writeFileSync } from 'node:fs';
import { VOCAB } from './lab.mjs';
const r = JSON.parse(readFileSync('raw/sketches.json','utf8'));
const syn = { Fire:['fire','flame','burn','blaze','ember'], Frost:['frost','ice','snow','cold','frozen'], Lightning:['lightning','thunder','bolt','storm'], Holy:['holy','sacred','divine','saint','shrine'], Dark:['dark','shadow','night'], Earth:['earth','stone','rock','soil','ground','mountain','hill'], Nature:['nature','tree','forest','leaf','green','root','grow'], Water:['water','river','sea','wave','lake','rain'], Sky:['sky','cloud','heaven','bird','wind'], Ruin:['ruin','broken','crumbl','collaps','wreck'], Grief:['grief','sorrow','mourn','weep','grave'], Glory:['glory','triumph','victory','crown','banner'] };
const stats = { total:r.length, nonAscii:0, tooTall:0, tooWide:0, themeWordInSketch:0, answerWordInNote:{1:0,2:0,3:0}, tokOut:0, ms:0 };
for (const x of r) {
  const L = x.sketch.split('\n');
  if (/[^\x20-\x7E\n]/.test(x.sketch)) stats.nonAscii++;
  if (L.length>14) stats.tooTall++;
  if (Math.max(...L.map(l=>l.length))>44) stats.tooWide++;
  if (VOCAB.some(v=>x.sketch.toLowerCase().includes(v.toLowerCase()))) stats.themeWordInSketch++;
  const words = x.ans.flatMap(t=>syn[t]); if (words.some(w=>x.note.toLowerCase().includes(w))) stats.answerWordInNote[x.tier]++;
  stats.tokOut += x.tokensOut; stats.ms += x.ms;
}
stats.avgTokOut = Math.round(stats.tokOut/r.length); stats.avgMs = Math.round(stats.ms/r.length);
console.log(JSON.stringify(stats));
// shuffled blind items (seeded)
let s = 12345; const rnd = () => (s = (s*1103515245+12345) & 0x7fffffff) / 0x7fffffff;
const ids = r.map((x,i)=>i).sort(()=>rnd()-0.5);
const key = ids.map((i,n)=>({ id:n+1, ai:r[i].ai, tier:r[i].tier, ans:r[i].ans }));
writeFileSync('raw/key.json', JSON.stringify(key,null,1));
const fmt = (withNote) => ids.map((i,n)=>`### ITEM ${n+1}\n\`\`\`\n${r[i].sketch}\n\`\`\`\n${withNote?`Client's note: ${r[i].note}\n`:''}`).join('\n');
const head = `You are playing a guessing game for a fantasy mercenary game. Each ITEM below is a client's ASCII sketch for a painting${'$NOTE'}. The client's real wish is exactly THREE themes chosen from this list of 12:\n${VOCAB.join(', ')}.\nFor EVERY item, give your best guess: the three themes in order of confidence (a theme may not repeat within an item) and a confidence 1-5 for the whole guess. Judge only from what is shown; do not look at any other file. Answer as a JSON object mapping item number to {"guess":[t1,t2,t3],"conf":n}. Write the JSON to the output path you were given, then reply with just "done".\n\n`;
const withNoteHead = head.replace('$NOTE',' and a short note');
const noNoteHead = head.replace('$NOTE','');
const A = ids.map((_,n)=>n);
const half = (arr,k)=>arr.slice(k*18,(k+1)*18);
function writeParts(name, withNote) {
  const body = ids.map((i,n)=>({n, text:`### ITEM ${n+1}\n\`\`\`\n${r[i].sketch}\n\`\`\`\n${withNote?`Client's note: ${r[i].note}\n`:''}`}));
  for (let k=0;k<2;k++) writeFileSync(`raw/${name}${k+1}.md`, (withNote?withNoteHead:noNoteHead)+body.slice(k*18,(k+1)*18).map(b=>b.text).join('\n'));
}
writeParts('A', true); writeParts('B', false);
