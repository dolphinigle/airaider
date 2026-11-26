// E-0408 round 6b (D-1103 point 461): repaint one quarter of the map at full size, so everything comes out finer relative to the map.
//   node tile.mjs tiles 00 medium   -> tiles/out-00.png (input tiles/in-00.png), cost logged to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const [dir, rc, q] = [process.argv[2], process.argv[3], process.argv[4] || 'medium'];
const prompt = `This is one quarter of a large hand-painted fantasy world map of a whole continent, seen from very high above at a slight angle. Repaint this quarter at full size, in the same soft painterly style and colours.

Keep everything where it is: every coastline, lake, river, mountain range, forest edge, desert, place and city stays in the same spot, shape and size. Only the detail changes: paint everything finer and smaller, as if seen from even higher. Every forest and jungle becomes a dense fine texture of hundreds of tiny trees. Mountains become ranges of many small peaks. Each place and city keeps its look and its footprint, drawn with finer, smaller buildings.

The edges of the image continue into the rest of the map, so paint right to the edges with no border or frame. No text, labels or lines.`;
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', '3072x2048'); fd.append('quality', q); fd.append('n', '1'); fd.append('output_format', 'png');
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, dir, `in-${rc}.png`))], { type: 'image/png' }), `in-${rc}.png`);
const t0 = Date.now();
const res = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!res.data) { console.error(JSON.stringify(res.error || res).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, dir, `out-${rc}.png`), Buffer.from(res.data[0].b64_json, 'base64'));
const costF = path.join(here, 'cost.json'), log = JSON.parse(fs.readFileSync(costF, 'utf8'));
const secs = Math.round((Date.now() - t0) / 1000);
log.push({ at: new Date().toISOString(), tag: `tile-${dir}-${rc}-${q}`, usage: res.usage ?? null, cost: +price(res.usage).toFixed(5), secs });
fs.writeFileSync(costF, JSON.stringify(log, null, 1));
console.log(`${dir}/out-${rc}.png $${price(res.usage).toFixed(3)} ${secs}s`);
