// E-0211 standing mannequin (designer: "first you make the ai create a 'sample image' of just someone standing ... scale it appropriately
// according to the character height ... put on the template ... this way in particular we can keep the head sizes similar"). One direct call.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINI } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const STANDIN = process.argv[2] === 'standin';
// standin (designer: "instead of mannequin should be a character like a 'normal' character"): a plain ordinary person, same pose.
const prompt = STANDIN ? [
  'One ordinary plain adult person for a game sprite size guide: an average build, short plain brown hair, a simple calm face, a plain grey linen tunic, plain dark trousers and simple brown boots, nothing in the hands, standing upright and still in three-quarter view facing right, arms relaxed at the sides, feet slightly apart, the whole figure from head to feet in the middle of the image.',
  MINI,
  'Background: plain flat solid magenta (#FF00FF); the image holds only the one person.',
].join('\n') : [
  'One plain grey artist\'s mannequin figure for a game sprite size guide: a smooth featureless light grey body with no face, no hair, no clothes, a clear dark outline, standing upright and still in three-quarter view facing right, arms relaxed at the sides, feet slightly apart, the whole figure from head to feet in the middle of the image.',
  MINI,
  'Background: plain flat solid magenta (#FF00FF); the image holds only the one mannequin.',
].join('\n');
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt, size: '1024x1024', quality: 'medium', n: 1 }) });
const j = await r.json(); if (!j.data) { console.log(JSON.stringify(j).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', STANDIN ? 'standin.png' : 'mannequin.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', JSON.stringify(j.usage));
