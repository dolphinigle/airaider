// E-0036: one gpt-image-2 low call draws one building as a top-down grid tile.
//   node building.mjs <tag> <size> "<building subject>" [low|medium]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [tag, size, subject, quality = 'low'] = process.argv.slice(2);
const prompt = `Use: one building tile for the base grid of a fantasy colony-management game, seen straight from above like RimWorld: a roofless cutaway showing the walls, floor and furniture inside.
Subject: ${subject} No people or animals.
Layout: one square building centered, filling about 90% of the image, walls on all four sides with a door at the bottom. Every object drawn from directly overhead, simple and readable at small size.
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading and vivid saturated colors.
Background: plain flat solid magenta (#FF00FF) outside the walls.`;
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size, quality, n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${tag}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', tag, size, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
