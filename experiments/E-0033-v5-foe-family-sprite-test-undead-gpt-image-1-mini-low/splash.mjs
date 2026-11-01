// E-0033 run 4: one full-body character image (the merc's photo, which the designer wants good), aimed at the
// designer's Live A Hero reference (Ryekie): bara proportions, dynamic splash pose, bold colors and effects. Style in words only.
//   node splash.mjs <low|medium>   → raw/splash-<q>.png; prints usage
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const Q = process.argv[2] || 'low';
const prompt = `Full-body character splash art for a Japanese mobile gacha RPG with kemono heroes: bold clean lineart, vivid saturated colors, glossy cel shading with strong rim light, energetic sparks and light streaks around the figure, dynamic foreshortened action pose leaping toward the viewer. The character: a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs, powerful frame), silver-grey fur with a white chest, a fierce confident fanged grin, wearing a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, gripping a curved sabre. Plain flat solid magenta (#FF00FF) background, no text, no frame.`;
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-1-mini', prompt, size: '1024x1536', quality: Q, background: 'opaque', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `splash-${Q}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok splash', Q, 'usage', JSON.stringify(j.usage));
