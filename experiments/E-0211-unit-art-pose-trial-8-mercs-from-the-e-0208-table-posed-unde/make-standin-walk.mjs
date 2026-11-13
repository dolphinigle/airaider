// E-0211 stand-in walk pair (designer: "the walking one in particular we want it to be absolutely correct"): the library stand-in, drawn as
// the two walk frames only, side by side at one scale, n=2 candidates; the best pair is picked by eye and spliced into the template.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const prompt = [
  'The input image is a sprite sheet of a plain stand-in person. Draw this same person, in exactly the same art style, proportions and size, twice side by side, both facing right in a clear side view (a slight three-quarter turn), standing on one shared ground line, with empty space between them. In both figures he carries his plain sword in his right hand held low and upright in front of his hip, the blade pointing up so the tip is at about the height of his eyes, never above his head (his scabbard at the left hip is empty), and his free arm swings as written. These are the two key frames of a natural, relaxed walk cycle to the right:',
  'LEFT figure, the step (contact) frame: the legs spread in a natural stride, the front leg reaching forward with the heel just touching the ground and the toes up, the back leg straight behind with only its toes on the ground, the body at its lowest, the arm on the side of the front leg swung back and the other arm swung forward, both arms relaxed and slightly bent.',
  'RIGHT figure, the passing frame: the standing leg straight under the body carrying all the weight, the other foot lifted only a little off the ground and swinging forward past the standing leg at about mid-shin height, its knee only slightly bent (a walk, not a march or a high knee raise), the body upright at its highest, both arms hanging relaxed close to the sides.',
  'Background: plain flat solid magenta (#FF00FF); only the two figures, no boxes, no text.',
].join('\n');
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', '1024x1024'); fd.append('quality', process.env.Q || 'medium'); fd.append('n', '2');
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw/lib/sheet-A.png'))], { type: 'image/png' }), 'sheet-A.png');
const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!j.data) { console.log(JSON.stringify(j).slice(0, 400)); process.exit(1); }
j.data.forEach((d, i) => fs.writeFileSync(path.join(here, 'raw/lib', `walk-${i + 1}.png`), Buffer.from(d.b64_json, 'base64')));
fs.writeFileSync(path.join(here, 'raw/lib/walk-prompt.txt'), prompt);
console.log('ok', j.data.length, JSON.stringify(j.usage));
