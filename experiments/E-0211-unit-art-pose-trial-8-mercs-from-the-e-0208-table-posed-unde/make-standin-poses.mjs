// E-0211 stand-in in stock poses (designer: "best if the mannequin is doing poses too corresponding to each ... but very standard poses so the ai
// dont just copy it"): one edit call, the style-matched stand-in (standin2.png) plus one sprite sheet for style, drawn in 7 plain poses in a row.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
export const POSES = ['stand', 'step', 'pass', 'sit', 'kneel', 'crouch', 'lunge'];
const prompt = [
  'The first input image is a plain stand-in person; the second is a finished sprite sheet, only for the art style. Draw the same stand-in person seven times in one row, left to right, all at exactly the same scale, standing on one shared ground line near the bottom of the image, with clear empty space between the figures, all facing right in three-quarter view, nothing in the hands, very plain stock poses:',
  '1 standing upright and still, arms relaxed at the sides, feet slightly apart; 2 walking, mid-stride, the front leg reaching forward heel down, the back leg on its toes; 3 walking, passing, the legs together under the body, one knee lifted a little; 4 sitting cross-legged on the ground, hands resting on the knees; 5 kneeling on one knee, the other foot planted, hands resting on the raised knee; 6 crouching low in a fighting guard, knees bent, both fists up; 7 a long low lunge to the right, the front knee bent, the back leg stretched straight, one arm reaching forward.',
  'Same art style as the second image (mini proportions, cel shading, lineart). Background: plain flat solid magenta (#FF00FF); only the seven figures, no boxes, no text.',
].join('\n');
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', '1536x1024'); fd.append('quality', 'medium');
for (const r of ['raw/standin2.png', 'raw/t1/sheet-smith.png']) fd.append('image[]', new Blob([fs.readFileSync(path.join(here, r))], { type: 'image/png' }), path.basename(r));
const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!j.data) { console.log(JSON.stringify(j).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', 'standin-poses.png'), Buffer.from(j.data[0].b64_json, 'base64'));
fs.writeFileSync(path.join(here, 'raw', 'standin-poses-prompt.txt'), prompt);
console.log('ok', JSON.stringify(j.usage));
