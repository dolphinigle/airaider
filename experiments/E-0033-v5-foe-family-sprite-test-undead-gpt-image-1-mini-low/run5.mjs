// E-0033 run 5 (designer: "a splash art (with transparent bg) on low, medium high, with the prices ... and teh sprite version,
// in live a hero sprite art"). Live A Hero's battle sprites (official screenshot, 2026-11-01) are full-proportion, three-quarter
// view standing figures in the splash's art, simpler and flatter: no chibi. gpt-image-1-mini, transparent background.
//   node run5.mjs <splash|sprite> <low|medium|high>   → raw/run5-<kind>-<q>.png; prints usage and cost
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [kind, Q] = process.argv.slice(2);
const who = 'a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs, powerful frame), silver-grey fur with a white chest, a confident fanged grin, wearing a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, gripping a curved sabre';
const PROMPT = {
  splash: `Full-body character splash art for a Japanese mobile gacha RPG with kemono heroes: bold clean lineart, vivid saturated colors, glossy cel shading with strong rim light, energetic sparks and light streaks around the figure, dynamic foreshortened action pose leaping toward the viewer. The character: ${who}. Transparent background, no text, no frame.`,
  sprite: `In-battle character sprites for a Japanese mobile gacha RPG with kemono heroes: the same character drawn three times side by side with wide empty gaps between them, each a full-body figure in three-quarter view facing right, normal (not chibi) proportions, bold clean outline, flat cel shading, bright saturated colors, crisp game-sprite look. The character: ${who}. Left: idle, standing ready with the sabre lowered. Middle: attack, slashing the sabre forward to the right. Right: hurt, guarding with the sabre raised in front of the chest, braced against a blow from the right. Same design, scale and baseline in all three. Draw each figure small, about 70% of the image height, fully inside the image with a wide empty margin on every side; nothing touches the image edges or another figure. Transparent background, no ground, no shadows, no text.`,
};
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-1-mini', prompt: PROMPT[kind], size: kind === 'splash' ? '1024x1536' : '1536x1024', quality: Q, background: 'transparent', output_format: 'png', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', kind, Q, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
const f = path.join(here, 'raw', `run5-${kind}-${Q}${process.argv[4] || ''}.png`);
fs.writeFileSync(f, Buffer.from(j.data[0].b64_json, 'base64'));
const cost = j.usage.input_tokens * 2e-6 + j.usage.output_tokens * 8e-6;   // gpt-image-1-mini: $2/M text in, $8/M image out (OpenAI pricing page, 2026-11-01)
let px = '';
if (kind === 'sprite') px = execFileSync('python3', [path.resolve(here, '../../v4/tools/sprites/split.py'), f, path.join(here, 'raw', `run5-sprite-${Q}${process.argv[4] || ''}`)]).toString().trim();
console.log('ok', kind, Q, 'out tokens', j.usage.output_tokens, 'cost $' + cost.toFixed(4), px);
