// E-0036 run 3 (designer: "one building per call ... try asking them to create FOUR versions, corresponding to the tiers (so the core upgrade) for each"):
// one gpt-image-2 low call draws one building at its four tiers, a 2x2 grid. Structure from OpenAI's prompting guide:
// use first, short labeled segments, one beat per panel, invariants restated.
//   node tiers.mjs <tag> <size> <building.json>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [tag, size, file] = process.argv.slice(2);
const b = JSON.parse(fs.readFileSync(path.join(here, file), 'utf8'));
const prompt = `Use: an upgrade sheet for one building in a fantasy colony-management game: the same building at its four upgrade tiers, as four tiles for the base grid.
Layout: a 2x2 grid of four equal square panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel seen straight from above like RimWorld, a roofless cutaway showing the walls, floor and furniture inside. The outer walls run along the panel's edges, filling it, with the door in the bottom wall.
Subject: ${b.subject} No people or animals.
Keep the same in all four panels: the footprint, the door position and the layout of the main pieces (${b.anchors}). Each tier keeps what the tier before it had, upgraded, and adds more.
Tier 1: ${b.t1}
Tier 2: ${b.t2}
Tier 3: ${b.t3}
Tier 4: ${b.t4}
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(here, 'raw', `${tag}.prompt.txt`), prompt);
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size, quality: 'low', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${tag}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', tag, size, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
