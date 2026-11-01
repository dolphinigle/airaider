// E-0035: crisp anime prompt (structure per OpenAI's image prompting guide: use, subject, style, constraints; style named
// explicitly as cel-shaded anime with flat color blocks and hard shadows) across model, quality and size. One call per run.
//   node run.mjs <model> <quality> <size> [tag]   → raw/<tag>.png; prints tokens and cost
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [model, quality, size, tag = `${model}-${quality}-${size}`] = process.argv.slice(2);
const prompt = `Use: the character's portrait card in a Japanese anime mobile gacha game with kemono (furry) heroes.
Subject: a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs), silver-grey fur with a white chest, a fierce confident fanged grin, wearing a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, gripping a curved sabre. Full body, dynamic action pose leaping toward the viewer.
Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light. Vivid saturated colors. Bright light streaks and sparks around the figure.
Background: plain flat solid magenta (#FF00FF); the image holds only the character and the effects.`;
// $ per 1M tokens (OpenAI pricing page, 2026-11-01): [text in, image out]
const RATE = { 'gpt-image-1-mini': [2, 8], 'gpt-image-2': [5, 30], 'gpt-image-2.5-flare': [5, 30], 'gpt-image-2.5-sunburst': [5, 30] }[model];
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model, prompt, size, quality, n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
fs.writeFileSync(path.join(here, 'raw', `${tag}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage, cost = (u.input_tokens * RATE[0] + u.output_tokens * RATE[1]) / 1e6;
console.log('ok', tag, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + cost.toFixed(4));
