import fs from 'node:fs';
import assert from 'node:assert/strict';
const original='../E-0565-mercs-and-thralls-in-the-original-cel-style-with-full-settin';
for (let i=1;i<=7;i++){
 const name='0'+i+'C.txt';
 const base=fs.readFileSync(original+'/prompts/'+name,'utf8');
 const magenta='The background behind them is flat magenta (#FF00FF).';
 const transparent='Only the background behind the four portraits is transparent (real alpha). The entire painted scene on the left stays fully opaque to every edge.';
 const prompt=base.replace(magenta,transparent);
 assert(!prompt.includes('magenta') && prompt.includes(transparent));
 assert.equal(prompt.replace(transparent,magenta),base);
 fs.writeFileSync('prompts/'+name,prompt);
}
