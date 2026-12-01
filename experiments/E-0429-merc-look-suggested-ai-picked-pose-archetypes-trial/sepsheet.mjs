// E-0429, the designer's test: the sheet drawn on the separator-only template (make-sep-template.py) with the separator splash
// (sep.mjs) as the look reference. images/edits 1280x1024, gpt-image-2.5-sunburst medium, transparent, direct, no re-rolls. The prompt is
// prompt-final.mjs's spritePrompt (stand-in template variant) with only the words about boxes and outlines changed (each swap is checked).
//   node sepsheet.mjs <tag ...>   -> raw/art/<tag>-sep-sheet.png (+ prompt); cost.json (run "sep", tag "<tag>-sep-sheet")
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tidy, v76spec } from './tidy.mjs';
import { spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', STOP = 1.95;
const KEY = fs.readFileSync(path.join(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^"|"$/g, '');
const costFile = path.join(here, 'cost.json');
const log = () => JSON.parse(fs.readFileSync(costFile, 'utf8'));
const total = () => log().reduce((s, e) => s + e.cost, 0);
const add = e => { const L = log(); L.push({ at: new Date().toISOString(), ...e }); fs.writeFileSync(costFile, JSON.stringify(L, null, 1)); };
const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
const V = process.env.VARIANT || 'sep'; // sep2: the round-2 template (full-length separators, samples filling their cells)
const SWAPS = [
  ['keeping its cyan boxes exactly where they are, the inside of every box transparent', 'keeping its thin cyan separator lines exactly where they are, every cell between them transparent; there is no outline around the image and no box around any cell'],
  [/Layout: the image \(1280 by 1024 pixels\) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan \(#00FFFF\) line, transparent inside, separated by thin empty gaps, in 3 rows/,
   'Layout: the image (1280 by 1024 pixels) is divided into cells by thin solid cyan (#00FFFF) separator lines that run only between neighbouring cells: no line along the outer edge of the image and no box drawn around any cell; the cells are transparent, in 3 rows'],
  ['nothing touches or crosses a box line', 'nothing touches or crosses a separator line or the image edge'],
  ["this character's splash art (the large panel) and four face portraits (the column on the right)", "this character's splash art (left of the cyan line) and four face portraits (the column on the right)"],
];
if (V === 'sep2') SWAPS.push(
  ['the standing height about 75% of the box height', 'the standing figure as tall as the stand-in, from the yellow line just under the top of its cell down to the ground line'],
  ["this character's splash art (left of the cyan line) and four face portraits (the column on the right)", "this character's splash art (left of the vertical cyan line) and four face portraits (the column on the right)"]);
// sep3 (D-1210; the designer accepted the template, D-1103 point 854): the sheet 1280x1008 on templates/t-<cm>-sep3.png, the round-2
// splash+faces (raw/sep/<merc>-sep2.png) as the look reference. Its numbers come from the template json (half size x 2): rows of 332 px
// with 6 px separators between them (332 + 6 + 332 + 6 + 332 = 1008), narrow cells about 251 px wide, one cell = a 220 cm box (E-0211).
// The four lines about the layout (the reference, the layout, the scale, the background) are rewritten whole; the rest is prompt-final's.
const SEP3 = (sp, T) => {
  const rows = [...new Set(T.horizontal.map(h => h.at))].sort((a, b) => a - b), cellH = rows[0] * 2;  // the half-size first row line x 2 = 332
  return {
    0: `The first input image is the empty sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and every cell between them transparent; there is no outline around the image and no outline around any cell. Every cell holds a plain stand-in person in a plain stock posture (standing, walking, sitting, kneeling, crouching or lunging), and each narrow cell has a thin yellow dashed line: both are only a size guide for this character, ${sp.height_cm} cm tall, in a cell that stands for 2.2 m from its top edge to its bottom edge. In each cell, replace the stand-in with the character in the pose written for that cell below (the written pose decides the posture; the stand-in only shows the scale): WHEN STANDING the character has the SAME HEIGHT as the stand-in, the top of the head (the hair included, not counting horns or ears) on the yellow line, the soles of the feet on the cell's bottom edge, and the SAME HEAD SIZE as the stand-in's head; crouching, kneeling and sitting poses use the same scale and the same head size, so they are lower, and they too rest on the cell's bottom edge; the wide attack cell has no yellow line and uses the same scale as the narrow cells. No stand-in remains anywhere in the finished sheet; the yellow lines may stay. The second input image is this character's splash art (left of its vertical cyan line) and four face portraits (the column on its right): draw the sprites as exactly this character, with the same face, hair, fur or skin, build, outfit, colors and gear.`,
    3: `Layout: the image (1280 by 1008 pixels) is divided into cells by thin solid cyan (#00FFFF) separator lines that run only between neighbouring cells, each from one edge of the image to the other or to the separator it meets; there is no line along the outer edge of the image and no outline around any cell. 3 rows of exactly equal height (${cellH} pixels each), with a separator ${(1008 - 3 * cellH) / 2} pixels thick between rows (${cellH} + ${(1008 - 3 * cellH) / 2} + ${cellH} + ${(1008 - 3 * cellH) / 2} + ${cellH} = 1008). Top row: five narrow cells. Middle row: five narrow cells. Bottom row: three narrow cells, then one wide cell as wide as two narrow ones.`,
    8: 'All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale: every figure rests on the bottom edge of its cell, and a standing figure is exactly as tall as the stand-in, its head top on the yellow line. Every cell is self-contained: the whole body, head to feet, and everything in the pose fit inside that one cell; nothing touches or crosses a separator line or the image edge; for example, a long weapon held at rest is angled up to fit, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.',
    13: 'Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their tools and small effects, and the yellow head lines where they stay.',
  };
};
// free (the designer: "try WITHOUT the yellow line, and just let the ai draw as much as it wants in each cell but ask them to make the scale
// consistent"): the separators-only template templates/t-free.png; no height, head line, 220 cm, percent or stand-in words anywhere.
const FREE = {
  0: "The first input image is the empty sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and the cells' backgrounds transparent. The second input image is this character's splash art (left of its vertical cyan line) and four face portraits (right of it): draw the sprites as exactly this character, with the same face, hair, fur or skin, build, outfit, colors and gear.",
  3: 'Layout: the image (1280 by 1008 pixels) is divided into cells by thin cyan (#00FFFF) separator lines between neighbouring cells, each running from edge to edge or to the line it meets; no outline around the image or any cell. Three rows of equal height. Top row: five narrow cells. Middle row: five narrow cells. Bottom row: three narrow cells, then one wide cell as wide as two narrow ones.',
  8: 'Size: choose one size for the character, as large as possible while every frame, the widest pose included, still fits its cell, and draw every frame at that same size. The feet rest on the bottom edge of the cell; apart from the feet, everything stays inside its cell, touching no line and no image edge; a long weapon is angled to fit and a spell or effect is drawn short.',
  13: 'Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their tools and small effects.',
};
// free75 (the designer: "still have the sample unit in the template. the sample unit should be so it with its head is roughly 75%" /
// "we dont want "as large as fits". we want to aim 75%" / "best i think if we dont tell them"): templates/t-free75.png (the free separators plus E-0211's stand-ins, a standing
// sample's hair top at 75% of the cell height, feet on the cell bottom); the free lines with the stand-in and the 75% target said outright.
const FREE75 = {
  0: "The first input image is the empty sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and the cells' backgrounds transparent. Each cell holds a plain stand-in figure that only shows the size and where the feet go: replace it with the character in that cell's pose, and leave no stand-in. The second input image is this character's splash art (left of its vertical cyan line) and four face portraits (right of it): draw the sprites as exactly this character, with the same face, hair, fur or skin, build, outfit, colors and gear.",
  8: "Size: in every cell draw the character at the stand-in's scale, one consistent size throughout (a sitting or crouching pose keeps that scale and is lower). The figure rests on the cell's bottom edge (the feet, or the seat when sitting); apart from that, everything stays inside its cell, touching no line and no image edge; a long weapon is angled to fit and a spell or effect is drawn short.",  // the designer: "best i think if we dont tell them": the 75% only in the template, no number here
};
// v76 (D-1103 point 862: Hedran's free75 sheet drew a line 15-18 px above the bottom and a frame on three sides, from "rests on the cell's
// bottom edge" against "touching no line and no image edge" in the bottom row; the designer: "yes fix the prompt" / "and check if the prompt
// has any other conraditiond / confusing / misleaidng"): templates/t-v76.png (free75 plus a short burst at the attack stand-in's hand).
const V76 = {
  7: "Each A and B pair, and the wind-up with the attack, are animation frames: the same character at the same size, the body in the same spot inside its cell (in the wide cell, at its left), only the pose changing. The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines. In the wide cell the attacker stands in the left half and strikes to the right. The wind-up and the attack show at most a short burst just leaving the hand or weapon, well inside the cell, like the wide cell's stand-in burst; the game adds the big effects later.",
  8: "Size: in every cell draw the character at the stand-in's scale, one consistent size throughout (a sitting or crouching pose keeps that scale and is lower). The feet, the seat when sitting, and anything set on the ground rest on the cell's bottom edge; everything else stays inside its cell, clear of every line and every image edge. In the bottom row the cell's bottom edge is the image's bottom edge: the feet stand on it and no line is drawn there. A long weapon stays inside its cell, its top well below the top of the cell.",
};
const want = { 0: 'The first input image is the empty sprite sheet', 3: 'Layout: the image (1280 by 1024 pixels)', 8: 'All sprites face right', 13: 'Background: transparent inside every box' };
for (const tag of process.argv.slice(2)) {
  const out = path.join(here, 'raw', 'art', `${tag}-${V}-sheet.png`); if (fs.existsSync(out)) continue;
  if (total() + 0.04 > STOP) { console.error('BUDGET stop'); process.exit(2); }
  const L = JSON.parse(fs.readFileSync(path.join(here, 'looks', tag + '.json'), 'utf8')), sp = L.spec_drawn ?? L.spec;
  let p = spritePrompt(sp, { template: true, standin: true });
  if (V === 'v76') p = spritePrompt(v76spec(sp, tag), { template: true, standin: true });
  if (V === 'free' || V === 'free75' || V === 'v76') {
    const lines = p.split('\n');
    if (V === 'v76' && !lines[7].startsWith('Each A and B pair')) { console.error('line 7 is not the frames line'); process.exit(1); }
    for (const [i, start] of Object.entries(want)) { if (!lines[i].startsWith(start)) { console.error('line', i, 'is not', start); process.exit(1); } lines[i] = (V === 'v76' && V76[i]) || (V !== 'free' && FREE75[i]) || FREE[i]; }
    if (V === 'v76') {
      lines[7] = V76[7];
      const scaly = sp.furry === 'scales';
      lines[0] = FREE75[0].replace('that only shows the size and where the feet go', "that shows the size, where the feet go and, in the wide cell, how far the attack's burst reaches")
        .replace('with the same face, hair, fur or skin,', scaly ? 'with the same face, scales,' : 'with the same face, hair, fur or skin,');
      lines[2] = lines[2].replace(/, curving out on the ground behind (him|her) in the sitting and kneeling (boxes|cells)/, '');  // no sitting or kneeling cell named
      lines[5] = lines[5].replace('the same face as every other cell (', 'the same person as every other cell (');
      lines[10] = lines[10].replace(/^Every layer the outfit names/, 'Outside the hurt cell, every layer the outfit names');
    }
    lines[2] = lines[2].replace(/,?\s*\d{3}\s*cm( tall)?/g, '');  // no height anywhere (the body line carried "177 cm")
    p = lines.join('\n').replace(/\bboxes\b/g, 'cells').replace(/\bbox\b/g, 'cell');
  } else if (V === 'sep3') {
    const T = JSON.parse(fs.readFileSync(path.join(here, 'templates', `t-${sp.height_cm}-sep3.json`), 'utf8')), lines = p.split('\n'), NEW = SEP3(sp, T);
    for (const [i, start] of Object.entries(want)) { if (!lines[i].startsWith(start)) { console.error('line', i, 'is not', start); process.exit(1); } lines[i] = NEW[i]; }
    p = lines.join('\n').replace(/\bboxes\b/g, 'cells').replace(/\bbox\b/g, 'cell');  // one word for the parts, so nothing reads as an outlined box
  } else for (const [a, b] of SWAPS) { const q = p.replace(a, b); if (q === p) { console.error('swap did not apply:', String(a).slice(0, 60)); process.exit(1); } p = q; }
  if (process.env.RENDER_ONLY) { fs.mkdirSync(path.join(here, 'raw', 'art'), { recursive: true }); fs.writeFileSync(out.replace('.png', '-prompt.txt'), p); console.log('rendered', out.replace('.png', '-prompt.txt')); continue; }
  fs.writeFileSync(out.replace('.png', '-prompt.txt'), p);
  const fd = new FormData();
  for (const [k, v] of Object.entries({ model: MODEL, prompt: p, size: ['sep3', 'free', 'free75', 'v76'].includes(V) ? '1280x1008' : '1280x1024', quality: Q, background: 'transparent', output_format: 'png' })) fd.append(k, v);
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'templates', ['free', 'free75', 'v76'].includes(V) ? `t-${V}.png` : `t-${sp.height_cm}-${V}.png`))], { type: 'image/png' }), 'template.png');
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', 'sep', `${tag}-${V === 'v76' ? 'v76' : ['sep3', 'free', 'free75'].includes(V) ? 'sep2' : V}.png`))], { type: 'image/png' }), 'splash.png');
  const t0 = Date.now();
  const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  const j = await r.json(); if (!r.ok) { console.log('FAILED', tag, JSON.stringify(j).slice(0, 300)); continue; }
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
  add({ run: 'sep', tag: tag + '-' + V + '-sheet', model: MODEL, quality: Q, direct: true, usage: j.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(j.usage).toFixed(5) });
  console.log(tag + '-' + V + '-sheet', '$' + price(j.usage).toFixed(4));
}
console.log(`spent so far $${total().toFixed(4)}`);
