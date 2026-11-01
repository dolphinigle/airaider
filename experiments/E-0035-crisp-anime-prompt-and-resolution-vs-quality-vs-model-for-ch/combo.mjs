// E-0035 run F (designer: "try asking for both at the same time, so a spritesheet of 4, where the first is the splash"):
// one gpt-image-2 low call draws the splash (left) and the three battle poses (right).
//   node combo.mjs <size> <tag> [low|medium]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [size, tag, quality = 'low'] = process.argv.slice(2);
const prompt = `Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a splash portrait plus three in-battle sprites.
Subject: a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs), silver-grey fur with a white chest, a confident fanged grin, a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, a curved sabre. The same character, identical design, drawn four times in a row with wide empty gaps between them:
1 (left, tallest, filling the full image height): splash art, a dynamic action pose leaping toward the viewer, with bright light streaks and sparks.
2: battle sprite, idle, full body in three-quarter view facing right, standing ready with the sabre lowered.
3: battle sprite, attack, slashing the sabre forward to the right.
4: battle sprite, hurt, guarding with the sabre raised in front of the chest, braced against a blow from the right.
Sprites 2 to 4 share one scale and baseline, each about 70% of the image height, with a wide empty margin on every side.
Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.
Background: plain flat solid magenta (#FF00FF); the image holds only the four figures and the splash's effects.`;
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size, quality, n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${tag}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', tag, size, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
