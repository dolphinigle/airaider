// E-0035: the battle sprite sheet with the crisp anime prompt on gpt-image-2 low at its smallest landscape size.
//   node sprite.mjs <model> <quality> <size> <tag>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [model, quality, size, tag] = process.argv.slice(2);
const prompt = `Use: in-battle character sprites for a Japanese anime mobile gacha game with kemono (furry) heroes.
Subject: the same character drawn three times side by side with wide empty gaps between them: a handsome, burly, heavily muscled wolfkin mercenary (bara build), silver-grey fur with a white chest, a confident fanged grin, a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, a curved sabre. Each is a full-body figure in three-quarter view facing right, with normal proportions. Left: idle, standing ready with the sabre lowered. Middle: attack, slashing the sabre forward to the right. Right: hurt, guarding with the sabre raised in front of the chest, braced against a blow from the right. Same design, scale and baseline in all three. Each figure is small, about 70% of the image height, fully inside the image with a wide empty margin on every side.
Style: modern anime cel-shaded game sprite with smooth clean digital coloring. Crisp, sharp, clean lineart. Flat color blocks with hard-edged cel shadows. Vivid saturated colors.
Background: plain flat solid magenta (#FF00FF); the image holds only the three figures.`;
const RATE = { 'gpt-image-1-mini': [2, 8], 'gpt-image-2': [5, 30] }[model];
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model, prompt, size, quality, n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
const f = path.join(here, 'raw', `${tag}.png`);
fs.writeFileSync(f, Buffer.from(j.data[0].b64_json, 'base64'));
const px = execFileSync('python3', [path.resolve(here, '../../v4/tools/sprites/split.py'), f, path.join(here, 'raw', tag)]).toString().trim();
const u = j.usage; console.log('ok', tag, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * RATE[0] + u.output_tokens * RATE[1]) / 1e6).toFixed(4), px);
