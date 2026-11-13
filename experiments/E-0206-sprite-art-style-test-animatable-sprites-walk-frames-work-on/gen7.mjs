// E-0206 round 7 (gen7.mjs, from gen5.mjs; designer, 2026-11-13: "ok i think we can do gpt 2.5 low for splash and medium for sprites for now. pls try
// with both wolf and alch and show me the results in the artifact."): gpt-image-2.5-sunburst; the splash is drawn fresh at low (E-0041's splash prompt,
// raw/r3-splash-<char>-1024x1024-a.txt), then the sprite sheet at medium with that splash supplied. Walk wording per the designer ("walk with left
// leg in front, then the other walk with right leg in front"): w2 = step with the left leg in front, step with the right leg in front; w3 = left step,
// passing, right step.
//   node gen7.mjs splash <wolf|alch>      ->  raw/r7-splash-<char>.png (generations, 1024x1024, low)
//   node gen7.mjs sprites <wolf|alch> <w2|w2p|w3>   (w2p, added after the designer's "does sunburst works with only two sprites for walk?": a 2-frame
//     walk of a left step and a passing pose, since left/right steps came out the same stride)  ->  raw/r7-mini-<char>-<walk>.png (edits, 1024x1024, medium, raw/r7-splash-<char>.png supplied)
// (round 5 header follows)
// E-0206 round 5 (gen5.mjs, from gen4.mjs; designer, 2026-11-13: "walk doesnt work, it still puts the same leg forward"; "work props: pls fix the
// specs"; "narrow is a lot better, so we have to extra space ... if walking with two still doesnt work after you fix it (still "sliding"),
// try three sprites instead. the extra should go to a new resting sprite (eg sitting down), and, for the one where we still keep two walking
// sprite, for attack windup. for style, just do mini anime only."). Walk frames are now named by their outline (step: legs wide apart;
// passing: legs together, one knee lifted), not by which leg; work poses from specs-r5-work.json; work boxes narrow.
//   node gen5.mjs <wolf|alch> <w2|w3>   w2: 2-frame walk + attack wind-up + rest; w3: 3-frame walk + rest. Mini anime only.
// (round 4 header follows)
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
const WORK = JSON.parse(fs.readFileSync(path.join(here, 'specs-r5-work.json'), 'utf8'));
for (const k of ['wolf', 'alch']) SP[k] = { ...SP[k], poses: { ...SP[k].poses, work: WORK[k] } };
const SPRITE = {
  hibit: 'Sprites only: detailed 16-bit era pixel art, like a modern hi-bit pixel RPG: a visible square pixel grid, a limited palette, one dark outline around the figure, 2-3 shading steps per color, crisp hard pixels, no anti-aliasing, no blur; normal adult proportions about 6 heads tall.',
  mini: 'Sprites only: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, clearly a grown adult with an adult face and the same build (muscles, curves) as the splash; a thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.',
};
const hurtTears = (gender, furry) => gender === 'man'
  ? `sexy but safe for work: any garment over his chest bursts and rips open to show his ${furry === true ? 'furry ' : furry === 'scales' ? 'scaled ' : ''}chest; if he is bare-chested, his straps, wraps and belts tear instead; more tears on sleeves, pant legs and outer layers, and the crotch stays covered`
  : 'sexy but safe for work: rips on sleeves, hems, the midriff, thighs and outer layers, and the bust and hips stay fully covered';
const useLine = sp => `Use: one character's art sheet for a Japanese anime mobile gacha game${sp.furry === true ? ' with kemono (furry) heroes' : ''}:`;

const STEP = (leg) => `step: mid-stride walking to the right, the legs spread wide apart, the character's ${leg} leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs`;
const PASSING = 'passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides';
const prompt = (sp, walk) => {
  const two = walk === 'w2' || walk === 'w2p';
  const top = `1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 walk frame A, ${STEP('left')}; 4 walk frame B, ${walk === 'w2' ? STEP('right') + ': the mirror of walk frame A, the other leg in front' : PASSING}`;
  const mid = two
    ? `5 attack wind-up, the moment before the blow of the attack in box 6, the weapon or arm drawn back; 6 (wide) attack to the right, ${sp.poses.attack}; 7 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)})`
    : `5 walk frame C, ${STEP('right')}: the mirror of walk frame A, the other leg in front; 6 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 7 (wide) attack to the right, ${sp.poses.attack}`;
  const bot = `8 victory, ${sp.poses.cheer}; 9 at their trade, frame A, the start of the motion; 10 the same trade, frame B, the end of the motion; 11 resting: sitting on the ground, relaxed and catching their breath, the weapon set down beside them. The trade: ${sp.poses.work}. The work frames show only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile`;
  return `The reference image is this character's splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} eleven animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn eleven times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height. Top row: four narrow boxes. Middle row: ${two ? 'one narrow box, one wide box as wide as two narrow ones, then one narrow box' : 'two narrow boxes, then one wide box as wide as two narrow ones'}. Bottom row: four narrow boxes.
Top row, left to right: ${top}.
Middle row, left to right: ${mid}.
Bottom row, left to right: ${bot}.
Idle A and B, ${walk === 'w2p' ? 'walk A and B (they alternate: step, passing, step, passing), the wind-up and the attack' : two ? 'walk A and B (they alternate: left leg in front, right leg in front), the wind-up and the attack' : 'walk A, B and C (played A, B, C, B: left step, passing, right step, passing)'}, and work A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk frames must have clearly different leg outlines. The attack stands in the left half of its wide box with the reach filling the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${SPRITE.mini}
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.`;
};

const MODEL = 'gpt-image-2.5-sunburst';
const [mode, ck, walk] = process.argv.slice(2);
if (!SP[ck] || !(mode === 'splash' || (mode === 'sprites' && ['w2', 'w2p', 'w3'].includes(walk)))) { console.error('usage: node gen7.mjs splash <wolf|alch> | sprites <wolf|alch> <w2|w3>'); process.exit(1); }
const size = '1024x1024', q = mode === 'splash' ? (process.env.SPLASHQ || 'low') : 'medium'; // SPLASHQ=medium (designer: "actually just use medium for both splash and sprite")
const tag = mode === 'splash' ? `r7-splash-${ck}${process.env.SPLASHQ === 'medium' ? '-med' : ''}` : `r7-mini-${ck}-${walk}`;
const p = mode === 'splash' ? fs.readFileSync(path.join(here, 'raw', `r3-splash-${ck}-1024x1024-a.txt`), 'utf8') : prompt(SP[ck], walk);
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const t0 = Date.now();
let r;
if (mode === 'splash') r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: MODEL, prompt: p, size, quality: q, n: 1 }) });
else {
  const fd = new FormData();
  fd.append('model', MODEL); fd.append('prompt', p); fd.append('size', size); fd.append('quality', q);
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', `r7-splash-${ck}.png`))], { type: 'image/png' }), 'splash.png');
  r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
}
const j = await r.json();
const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0;
const costFile = path.join(here, 'cost.json'), log = JSON.parse(fs.readFileSync(costFile, 'utf8'));
log.push({ at: new Date().toISOString(), tag, model: MODEL, size, quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'out', u.output_tokens, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
