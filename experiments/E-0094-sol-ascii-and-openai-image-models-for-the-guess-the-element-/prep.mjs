import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
const VOCAB = ['Fire','Frost','Lightning','Holy','Dark','Earth','Nature','Water','Sky','Ruin','Grief','Glory'];
const r = JSON.parse(readFileSync('raw/results.json','utf8'));
let s = 99; const rnd = () => (s = (s*1103515245+12345) & 0x7fffffff) / 0x7fffffff;
const head = `You are playing a guessing game for a fantasy mercenary game. Each ITEM is a client's sketch for a painting. The client's real wish is exactly TWO themes chosen from this list of 12:\n${VOCAB.join(', ')}.\nThe picture may show a theme literally or only by association. For EVERY item, give your best guess: the two themes in order of confidence (no repeats) and a confidence 1-5. Judge only from what is shown; do not open any other file or directory. Answer as a JSON object mapping item number to {"guess":[t1,t2],"conf":n}. Write the JSON to the output path you were given, then reply with just "done".\n\n`;
const key = {};
for (const kind of ['sol','mini','img2']) {
  const items = r.filter(x=>x.kind===kind).sort(()=>rnd()-0.5);
  key[kind] = items.map((x,i)=>({ id:i+1, pi:x.pi, style:x.style, ans:x.pair }));
  let md = head;
  items.forEach((x,i)=>{
    if (kind==='sol') md += `### ITEM ${i+1}\n\`\`\`\n${x.sketch}\n\`\`\`\n\n`;
    else { const f=`raw/blind/${kind}-${String(i+1).padStart(2,'0')}.jpg`; copyFileSync(x.file, f); md += `### ITEM ${i+1}\nImage file: ${process.cwd()}/${f}\n\n`; }
  });
  writeFileSync(`raw/G-${kind}.md`, md);
}
writeFileSync('raw/key.json', JSON.stringify(key,null,1));
