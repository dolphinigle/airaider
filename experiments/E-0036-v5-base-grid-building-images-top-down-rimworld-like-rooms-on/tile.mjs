// E-0036 run 2 (designer: "i dont think you want the magenta thing, just make it full sized for this since its a square"):
// full-bleed building tiles, brighter style. One building per square, or two squares side by side in one call.
//   node tile.mjs <tag> <size> "<subject A>" ["<subject B>"]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [tag, size, a, b] = process.argv.slice(2);
const view = 'seen straight from above like RimWorld: a roofless cutaway showing the walls, floor and furniture inside. Every object drawn from directly overhead, simple and readable at small size. No people or animals.';
const style = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game.';
const prompt = b
  ? `Use: two building tiles for the base grid of a fantasy colony-management game, ${view}
Layout: two equal squares side by side, split exactly down the middle. Each square is one building whose outer walls run along that square's edges, filling it completely, with a door in the bottom wall.
Left square: ${a}
Right square: ${b}
${style}`
  : `Use: one building tile for the base grid of a fantasy colony-management game, ${view}
Layout: the building's outer walls run along the image edges, filling the whole square, with a door in the bottom wall.
Subject: ${a}
${style}`;
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size, quality: 'low', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${tag}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', tag, size, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
