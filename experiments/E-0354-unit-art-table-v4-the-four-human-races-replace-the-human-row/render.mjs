// E-0354: write each sample's two rendered prompts (splash+faces, sheet) to prompts/, for the context-free read before any image call.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const f of fs.readdirSync(path.join(here, 'specs')).filter(f => f.endsWith('.json')))
  for (const [k, sp] of Object.entries(JSON.parse(fs.readFileSync(path.join(here, 'specs', f), 'utf8')))) {
    const id = f.slice(0, -5) + '__' + k;
    fs.writeFileSync(path.join(here, 'prompts', id + '-splash.txt'), splashFacesPrompt(sp));
    fs.writeFileSync(path.join(here, 'prompts', id + '-sheet.txt'), spritePrompt(sp, { template: true, standin: true }));
  }
