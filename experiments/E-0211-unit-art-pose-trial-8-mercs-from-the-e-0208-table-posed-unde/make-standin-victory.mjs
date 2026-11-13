// E-0211 stand-in victory with the whole sword in view (designer: "the sword victory pose clips?"): the library sheet's victory sword ran into
// its box top. One figure, the sword overhead and fully visible, n=2; picked by eye and spliced over sheet A's victory box.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const prompt = [
  'The input image is a sprite sheet of a plain stand-in person with a plain short sword. Draw this same person once, in exactly the same art style, proportions and size as in the sheet, in the middle of a tall image with plenty of empty space above and below: the victory pose, standing upright with his feet apart, facing right in three-quarter view, one fist raised high above his head holding the sword straight up, the whole sword fully visible from pommel to tip, the other fist clenched at his side, a big open grin. He has only this one sword: the brown scabbard at his left hip is empty, no hilt in it.',
  'Background: plain flat solid magenta (#FF00FF); only the one figure, no boxes, no text.',
].join('\n');
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', '1024x1536'); fd.append('quality', process.env.Q || 'medium'); fd.append('n', '2');
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw/lib/sheet-A.png'))], { type: 'image/png' }), 'sheet-A.png');
const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!j.data) { console.log(JSON.stringify(j).slice(0, 400)); process.exit(1); }
j.data.forEach((d, i) => fs.writeFileSync(path.join(here, 'raw/lib', `victory-${i + 1}.png`), Buffer.from(d.b64_json, 'base64')));
fs.writeFileSync(path.join(here, 'raw/lib/victory-prompt.txt'), prompt);
console.log('ok', JSON.stringify(j.usage));
