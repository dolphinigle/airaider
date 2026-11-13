// E-0206 round 4 (designer, 2026-11-13): the sprite call with the square splash supplied (images/edits, 1024x1024, low), new frame set:
// "2 base, 2 walk, 1 victory, 1 damaged, 1 WIDE attacking (remove wind up for now), two WIDE work"; walk frames with different feet
// forward; a two-frame idle "think fire emblem sprites"; work "as little [props] as possible ... theyll get attached to tiles"; and a
// variant with each work frame in one narrow box ("pls experiment if we make work into just one tile does it still look good").
// Sentences reused from E-0041 prompt.mjs as in gen3.mjs; the splash is round 3's square draw a (raw/r3-splash-<char>-1024x1024-a.png).
//   node gen4.mjs <hibit|mini> <wolf|alch> <wide|narrow>    ->  raw/r4-<style>-<char>-<work>.png (+ .txt); cost appended to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const E41 = path.join(here, '..', fs.readdirSync(path.join(here, '..')).find(d => d.startsWith('E-0041-')));
const { subject } = await import(path.join(E41, 'units.mjs'));
const { STYLE } = await import(path.join(E41, 'prompt.mjs'));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const spec = (file, skill) => JSON.parse(fs.readFileSync(path.join(E41, 'specs', file), 'utf8')).find(s => s.skill === skill);
const SP = { wolf: spec('wolfkin-man.json', 'Two-handed'), alch: spec('human-woman.json', 'Alchemy') };
const SPRITE = {
  hibit: 'Sprites only: detailed 16-bit era pixel art, like a modern hi-bit pixel RPG: a visible square pixel grid, a limited palette, one dark outline around the figure, 2-3 shading steps per color, crisp hard pixels, no anti-aliasing, no blur; normal adult proportions about 6 heads tall.',
  mini: 'Sprites only: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, clearly a grown adult with an adult face and the same build (muscles, curves) as the splash; a thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.',
};
const hurtTears = (gender, furry) => gender === 'man'
  ? `sexy but safe for work: any garment over his chest bursts and rips open to show his ${furry === true ? 'furry ' : furry === 'scales' ? 'scaled ' : ''}chest; if he is bare-chested, his straps, wraps and belts tear instead; more tears on sleeves, pant legs and outer layers, and the crotch stays covered`
  : 'sexy but safe for work: rips on sleeves, hems, the midriff, thighs and outer layers, and the bust and hips stay fully covered';
const useLine = sp => `Use: one character's art sheet for a Japanese anime mobile gacha game${sp.furry === true ? ' with kemono (furry) heroes' : ''}:`;

const prompt = (st, sp, work) => `The reference image is this character's splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} nine animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn nine times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided into boxes, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height. Top row: four narrow boxes. Middle row: two narrow boxes, then one wide box as wide as two narrow ones. Bottom row: ${work === 'wide' ? 'two wide boxes' : 'two narrow boxes on the left, and plain magenta with no box to their right'}.
Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 walk frame A, mid-stride walking to the right, the near leg forward and the far leg back, the arms swinging opposite to the legs; 4 walk frame B, mid-stride walking to the right, the far leg forward and the near leg back, the arms swinging the other way, so the legs clearly swap between frames A and B.
Middle row, left to right: 5 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 6 victory, ${sp.poses.cheer}; 7 (wide) attack to the right, ${sp.poses.attack}.
Bottom row, left to right: 8${work === 'wide' ? ' (wide)' : ''} at their trade, frame A, the start of the motion; 9${work === 'wide' ? ' (wide)' : ''} the same trade, frame B, the end of the motion. The trade: ${sp.poses.work}. The work frames show only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Idle A and B, walk A and B, and work A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing.${work === 'wide' ? ' In the wide boxes the character stands in the left half and the reach, tool or small object fills the right half.' : ' The attack stands in the left half of its wide box with the reach filling the right half.'}
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${SPRITE[st]}
Background: plain flat solid magenta (#FF00FF) inside every box and around them; the image holds only the boxes, the figures, their tools and small effects.`;

const [st, ck, work] = process.argv.slice(2);
if (!SPRITE[st] || !SP[ck] || !['wide', 'narrow'].includes(work)) { console.error('usage: node gen4.mjs <hibit|mini> <wolf|alch> <wide|narrow>'); process.exit(1); }
const tag = `r4-${st}-${ck}-${work}`, p = prompt(st, SP[ck], work), size = '1024x1024', q = 'low';
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const t0 = Date.now(), fd = new FormData();
fd.append('model', 'gpt-image-2'); fd.append('prompt', p); fd.append('size', size); fd.append('quality', q);
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', `r3-splash-${ck}-1024x1024-a.png`))], { type: 'image/png' }), 'splash.png');
const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
const j = await r.json();
const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0;
const costFile = path.join(here, 'cost.json'), log = JSON.parse(fs.readFileSync(costFile, 'utf8'));
log.push({ at: new Date().toISOString(), tag, size, quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'out', u.output_tokens, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
