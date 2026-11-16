// E-0354: write the rendered prompts (splash+faces, sheet) of the given merc ids ("<race>-<gender>/<key>") to prompts/,
// for the context-free read before any image call. Usage: node render.mjs <id ...>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const ids = process.argv.slice(2);
if (!ids.length) { console.error('usage: node render.mjs <race-gender/key ...>'); process.exit(1); }
for (const id of ids) {
  const [t, k] = id.split('/');
  const sp = JSON.parse(fs.readFileSync(path.join(here, 'specs', t + '.json'), 'utf8'))[k];
  if (!sp) { console.error('unknown id', id); process.exit(1); }
  const f = t + '__' + k;
  fs.writeFileSync(path.join(here, 'prompts', f + '-splash.txt'), splashFacesPrompt(sp));
  fs.writeFileSync(path.join(here, 'prompts', f + '-sheet.txt'), spritePrompt(sp, { template: true, standin: true }));
}
console.log(ids.length, 'mercs rendered');
