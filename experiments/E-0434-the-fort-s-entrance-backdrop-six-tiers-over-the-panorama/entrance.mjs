// E-0434 (D-1103 point 889): the fort's Entrance, the homecoming's backdrop: one sheet of six tiers (the War Room's tier picks one), a
// cut-out with a transparent sky so the hold's own panorama (its biome, the season) shows behind it. E-0428's room template adapted to an
// outside view; its STYLE line and style reference (E-0428 ref/style.png); gpt-image-2.5-sunburst medium, images/edits, transparent, direct
// (a trial, D-0587); no re-rolls unless the designer asks.
//   node entrance.mjs render|draw [gatehouse]   -> prompt.txt / prompt-gatehouse.txt, raw/entrance.png / raw/gatehouse.png, cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const STYLE_PNG = '/home/irvan/airaider-fix/experiments/E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin/ref/style.png';
const STYLE = 'Style: clean modern game illustration with crisp dark lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const TIERS = [
  'Tier 1, a makeshift camp: a palisade of rough grey logs lashed with rope, their tops sharpened, two log watch-platforms for towers, gates of lashed logs, patched sacking hung on them, a bare dirt ground.',
  'Tier 2, a proper timber fort: a wall of honey-coloured planed timber on red brick footings, a low plank parapet capped with red clay tiles, two square timber towers with red tiled roofs, plank gates with black iron bands, a gravel ground.',
  'Tier 3, a stone castle: a wall of cool blue-grey dressed stone with a crenellated top, two round stone towers with crenellations, a round-arched gateway with a raised black iron portcullis, iron lamps beside it, a grey flagstone ground.',
  'Tier 4, a fine walled manor: a wall of warm honey sandstone topped by a turned dark wood balustrade, two towers with dark wood upper storeys and gold trim, gates of dark polished wood with brass studs, brass lamps glowing amber, a ground of neat paving stones.',
  'Tier 5, a royal palace: a wall of gleaming white-and-gold marble topped by a white-and-gold marble balustrade, two towers with gilded domes, gilded gates, ivory and gold trim, a ground of white marble paving.',
  'Tier 6, legendary and enchanted: a wall of dark green-black marble inlaid with softly glowing pale-blue swirling vine and knotwork lines, two towers with silver spires, polished silver gates, small floating orbs of light drifting above the gateway, a ground of dark polished stone.',
];
export const PROMPT = [
  "Use: six views of the main gate of a mercenary company's fort in a 2D side-view fantasy game, the same gate at its six upgrade tiers, each tier clearly richer than the one before; each is shown full screen when the company's mercenaries come home and stand in front of it. The game draws the distant landscape behind it.",
  'The attached picture is one panel from this game\'s rooms, shown only for its drawing style: draw with the same lineart weight, flat colour blocks and cel shading. Each tier keeps its own materials and colours as written below, and the gate\'s pieces come from this text, not from the picture.',
  'Layout: a grid of six equal panels, two across and three down, each panel a wide 16:9 rectangle, with thin dark gutters between them. Reading order: top row tiers 1 and 2, middle row tiers 3 and 4, bottom row tiers 5 and 6. The panels are unlabelled.',
  "View: every panel is a wide view from outside the fort, seen by a viewer standing on the open ground in front of it and looking straight at its outer wall. The wall runs from the left edge to the right edge; the main gateway is in the centre, its two gates standing wide open, the fort's inner yard seen through it, nothing of the yard rising above the wall; a tower stands on each side of the gateway. The wall's top is at about the middle of the panel and the towers' tops stay well below the panel's top edge.",
  'Subject: the fort\'s Entrance. No people or animals. A long crimson banner hangs on each tower, crimson in every tier.',
  'The same layout in all six panels: the wall, the gateway and the two towers in the same places at the same size; their materials and details follow the tier.',
  'In every panel the ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken ground, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer. The foot of the wall stands on the three-quarter line.',
  'Each tier is plainly a step up from the one before: a different wall material, different towers and a different ground, so no two neighbouring tiers could be mistaken for each other.',
  ...TIERS, STYLE,
  "Sky: everywhere above and around the wall and the towers is fully transparent, the sky seen through the gateway too, with crisp edges and no haze; the wall, the towers, the gates, the yard seen through the gateway and the ground are fully opaque.",
].join('\n');
// (B) point 891: a standalone gatehouse cut-out, standing right of the hold's grid on the ground row (decorative, no slot); the same tiers.
export const GATEHOUSE = [
  "Use: six pictures of the gatehouse of a mercenary company's fort in a 2D fantasy base-building game, the gatehouse at its six upgrade tiers, each tier clearly richer than the one before. In the game it stands on its own at the right end of the fort, as a decoration.",
  'The attached picture is one picture of this game\'s rooms, shown only for its drawing style: draw with the same lineart weight, flat colour blocks and cel shading. Each tier keeps its own materials and colours as written below, and the gatehouse\'s pieces come from this text, not from the picture.',
  'Layout: a grid of six equal panels, two across and three down, each panel a wide 16:9 rectangle, with clear empty space between them. Reading order: top row tiers 1 and 2, middle row tiers 3 and 4, bottom row tiers 5 and 6. The panels are unlabelled.',
  "View: every panel shows the whole gatehouse from the front, seen straight on: a gateway in the centre with its two gates standing wide open, the road running in through it, and a tower on each side of the gateway. The gatehouse stands alone with clear empty space on its left, its right and above it; it fills about two thirds of the panel's width, its towers' tops well below the panel's top edge.",
  "Subject: the fort's gatehouse. No people or animals. A long crimson banner hangs on each tower, crimson in every tier.",
  'The same layout in all six panels: the gateway and the two towers in the same places at the same size; their materials and details follow the tier.',
  "In every panel the gatehouse's base and the strip of road under it stand on the panel's bottom edge, running to that edge, with nothing below them.",
  'Each tier is plainly a step up from the one before: a different wall material, different towers and a different road, so no two neighbouring tiers could be mistaken for each other.',
  ...TIERS.map(t => t.replace(/a ground of /, 'a road of ').replace(/a round-arched gateway with a raised black iron portcullis/, 'a round-arched gateway with open iron-bound gates under a raised black iron portcullis').replace(/a palisade of rough grey logs lashed with rope, their tops sharpened/, 'walls of rough grey logs lashed with rope, their tops sharpened').replace(/ground\.$/, 'road.')), STYLE,
  "Background: everywhere around the gatehouse is fully transparent, the sky seen through the gateway too, with crisp edges and no haze, every glow staying inside its own shape; the gatehouse, its gates, the road and the yard seen through the gateway are fully opaque.",
].join('\n');
const [mode] = process.argv.slice(2);
const JOB = process.argv[3] === 'gatehouse' ? { prompt: GATEHOUSE, file: 'gatehouse' } : { prompt: PROMPT, file: 'entrance' };
if (mode === 'render') { fs.writeFileSync(path.join(here, JOB.file === 'entrance' ? 'prompt.txt' : 'prompt-gatehouse.txt'), JOB.prompt + '\n'); console.log(JOB.prompt.split(/\s+/).length, 'words'); }
else if (mode === 'draw') {
  const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^["']|["']$/g, '');
  fs.mkdirSync(path.join(here, 'raw'), { recursive: true }); const out = path.join(here, 'raw', JOB.file + '.png');
  if (fs.existsSync(out)) { console.log('drawn already'); process.exit(0); }
  const fd = new FormData();
  for (const [k, v] of Object.entries({ model: 'gpt-image-2.5-sunburst', prompt: JOB.prompt, size: '3072x2592', quality: 'medium', background: 'transparent', output_format: 'png', n: '1' })) fd.append(k, v);
  fd.append('image[]', new Blob([fs.readFileSync(STYLE_PNG)], { type: 'image/png' }), 'style.png');
  const t0 = Date.now(), r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd }), j = await r.json();
  if (!r.ok) { console.log('FAILED', JSON.stringify(j).slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
  const u = j.usage, im = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0;
  const old = fs.existsSync(path.join(here, 'cost.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'cost.json'), 'utf8')) : [];
  fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify([...old, { at: new Date().toISOString(), tag: JOB.file, quality: 'medium', direct: true, usage: u, seconds: (Date.now() - t0) / 1000, cost: +cost.toFixed(5) }], null, 1));
  console.log('drawn $' + cost.toFixed(4), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
