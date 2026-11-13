// E-0211 stand-in in the sprites' own art style (designer: "i thikn you want the stand in to have the same artstyle though?"): an edit call
// with two finished sprite sheets as style references; it draws one plain ordinary person, not either character.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const refs = ['raw/t1/sheet-smith.png', 'raw/t1/sheet-sniper.png'];
const prompt = [
  'The two input images are finished sprite sheets from one game. They are only a style reference: draw a new, different character in exactly their art style (the same mini proportions, head size against the body, lineart weight, cel shading, colors and finish), as if it were one more sprite from the same sheets.',
  'The new character: one ordinary plain adult person of average build and average looks, short plain brown hair, a simple calm face, a plain grey linen tunic with a brown belt, plain dark trousers and simple brown boots, nothing in the hands, standing upright and still in three-quarter view facing right, arms relaxed at the sides, feet slightly apart, the whole figure from head to feet in the middle of the image, drawn large.',
  'Background: plain flat solid magenta (#FF00FF); the image holds only the one person, no boxes and no other figures.',
].join('\n');
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', '1024x1024'); fd.append('quality', 'medium');
for (const r of refs) fd.append('image[]', new Blob([fs.readFileSync(path.join(here, r))], { type: 'image/png' }), path.basename(r));
const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!j.data) { console.log(JSON.stringify(j).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', 'standin2.png'), Buffer.from(j.data[0].b64_json, 'base64'));
fs.writeFileSync(path.join(here, 'raw', 'standin2-prompt.txt'), prompt);
console.log('ok', JSON.stringify(j.usage));
