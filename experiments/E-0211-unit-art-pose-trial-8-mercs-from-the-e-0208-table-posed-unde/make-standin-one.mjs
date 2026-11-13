// E-0211 one stand-in figure: node make-standin-one.mjs <name> "<pose>"  (Q=high|medium). Same person and art style as raw/lib/sheet-A.png,
// one figure with room around it, n=2 candidates -> raw/lib/<name>-1.png, -2.png. Used for library figures that must stay low enough to fit a
// 2.2 m box for a 2 m merc (designer: "remember the tallest character we have is like 2m"; "you want him to hold the sword horzontally then").
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const [name, pose] = process.argv.slice(2);
const prompt = [
  `The input image is a sprite sheet of a plain stand-in person with a plain short sword. Draw this same person once, in exactly the same art style, proportions and size as in the sheet, in the middle of a tall image with plenty of empty space above and below: ${pose}`,
  'He has only this one sword; when it is in his hands the brown scabbard at his left hip is empty. Background: plain flat solid magenta (#FF00FF); only the one figure, no boxes, no text.',
].join('\n');
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', '1024x1536'); fd.append('quality', process.env.Q || 'high'); fd.append('n', '2');
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw/lib/sheet-A.png'))], { type: 'image/png' }), 'sheet-A.png');
const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!j.data) { console.log(JSON.stringify(j).slice(0, 400)); process.exit(1); }
j.data.forEach((d, i) => fs.writeFileSync(path.join(here, 'raw/lib', `${name}-${i + 1}.png`), Buffer.from(d.b64_json, 'base64')));
fs.writeFileSync(path.join(here, 'raw/lib', `${name}-prompt.txt`), prompt);
console.log('ok', name, JSON.stringify(j.usage.output_tokens));
