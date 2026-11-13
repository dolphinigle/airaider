// E-0206 round 8 (gen8.mjs, from gen7.mjs; designer, 2026-11-13: "pls try making the image slightly wider so we can fit FIVE images per row ... (5x3 is
// the same box size for each as before). try with: base1, base2, walk1, walk2, victory | rest1, rest2, wind up, attacking (two size) | damaged, work1,
// work2, work3, work4 (here pick the top two skills, eg mining and doctor)."): 1280x1024 (boxes 256x341 as in the 1024x1024 4x3 sheet), medium, the
// round-7 splash supplied; two trades per merc from specs-r8-work.json; a general line keeps a long weapon at rest angled to fit its box.
//   node gen8.mjs <wolf|alch>   ->  raw/r8-mini-<char>.png
//   LAYOUT=wide4 node gen8.mjs <wolf|alch>   ->  raw/r8w-mini-<char>.png: the designer's alternative "(alternatively make the work two cells wide
//     each)": 1280x1360, a fourth row; row 3 hurt + work 1 and 2 (wide), row 4 work 3 and 4 (wide) and one empty cell.
//   LAYOUT=wide3 node gen8.mjs <wolf|alch>   ->  raw/r8o-mini-<char>.png: the designer's fix ("no for two wide dont want fourth row", "just remove
//     the 'second ojb'"): 1280x1024, one trade (the first in specs-r8-work.json) in two wide boxes; bottom row hurt, work A (wide), work B (wide).
// (round 7 header follows)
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
const WIDE = process.env.LAYOUT === 'wide4', ONE = process.env.LAYOUT === 'wide3';
// GRID=px | merge (designer: "you can try playing with the prompt too, eg instructing them to have exact sizes for the grid"; the 1 narrow + 2 wide
// bottom row came out 25-105 px off the columns in 9 of 10 sheets): px adds exact pixel sizes; merge describes a 5x3 grid of cells with wide boxes as
// two merged cells. Only for LAYOUT=wide3.
const GRID = process.env.GRID;
// LAYOUT=swap (designer: "keep 5x3 grid. top one is base base walk walk victory. second is damaged work1 work2 work3 work4 (two kidns of work, each one
// cell). thrid is: rest1, rest2, wind up, attack (2 wide)."): no row mixes one narrow box with two wide ones; plain box wording, tags r8s-*.
const SWAP = process.env.LAYOUT === 'swap';
// LAYOUT=four (designer: "ok try a 4 image next: base, base, walk walk | victory damaged work work | rest rest attack (wide)"): 1024x1024, 4x3 boxes of
// 256x341, one trade (the first in specs-r8-work.json), no wind-up; tags r8f-*.
const FOUR = process.env.LAYOUT === 'four';
// LAYOUT=cols (designer: "ok 5 per row is better. try this next: base1 base2 victory work1 (wide) | walk1 walk2 damaged work2 (wide) | rest1 rest2
// wind up attack (wide0"): 1280x1024, every row three narrow boxes then one wide; one trade; tags r8c-*.
const COLS = process.env.LAYOUT === 'cols';
const W8 = JSON.parse(fs.readFileSync(path.join(here, 'specs-r8-work.json'), 'utf8'));
const prompt = (sp, ck) => {
  const [[s1, w1], [s2, w2]] = W8[ck];
  return `The reference image is this character's splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} ${ONE ? 'twelve' : 'fourteen'} animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn ${ONE ? 'twelve' : 'fourteen'} times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
${ONE && GRID === 'merge' ? 'Layout: the image is a grid of 5 equal columns (each 256 pixels wide) and 3 equal rows (each 341 pixels tall), drawn with thin solid cyan (#00FFFF) lines on plain magenta. Every sprite fills one cell, except the attack and the two work frames: each of those fills two neighbouring cells merged into one wide box, with the line between those two cells left out. So the column lines run straight down the whole image, and only a merged box skips a line. Top row: five cells. Middle row: three cells, then one merged box over the last two columns. Bottom row: one cell, then a merged box over columns 2 and 3, then a merged box over columns 4 and 5.' : `Layout: the image is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in ${WIDE ? 4 : 3} rows of equal height.`}${ONE && GRID === 'merge' ? '' : ` Top row: five narrow boxes. ${WIDE ? 'Second row' : 'Middle row'}: three narrow boxes, then one wide box as wide as two narrow ones. ${WIDE ? 'Third row: one narrow box, then two wide boxes. Bottom row: two wide boxes, and plain magenta with no box in the last narrow space.' : ONE ? 'Bottom row: one narrow box, then two wide boxes.' + (GRID === 'px' ? ' Exact sizes: the image is 1280 by 1024 pixels; every row is 341 pixels tall; every narrow box is 256 pixels wide and every wide box 512 pixels wide, so the box lines fall at 256, 512, 768 and 1024 pixels from the left in the top row, at 256, 512 and 768 in the middle row, and at 256 and 768 in the bottom row, continuing the column lines of the rows above.' : '') : 'Bottom row: five narrow boxes.'}`}
Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 walk frame A, ${STEP('left')}; 4 walk frame B, ${PASSING}; 5 victory, ${sp.poses.cheer}.
${WIDE ? 'Second' : 'Middle'} row, left to right: 6 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 7 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed; 8 attack wind-up, the moment before the blow of the attack in box 9, the weapon or arm drawn back; 9 (wide) attack to the right, ${sp.poses.attack}.
${ONE ? `Bottom row, left to right: 10 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 11 (wide) at their trade, frame A, the start of the motion; 12 (wide) the same trade, frame B, the end of the motion. The trade: ${w1}.` : `${WIDE ? 'Third' : 'Bottom'} row, left to right: 10 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 11${WIDE ? ' (wide)' : ''} ${s1.toLowerCase()} frame A, the start of the motion; 12${WIDE ? ' (wide)' : ''} ${s1.toLowerCase()} frame B, the end of the motion${WIDE ? '.\nBottom row, left to right:' : ';'} 13${WIDE ? ' (wide)' : ''} ${s2.toLowerCase()} frame A, the start of the motion; 14${WIDE ? ' (wide)' : ''} ${s2.toLowerCase()} frame B, the end of the motion. The trades: ${w1}; ${w2}.`} The work frames show only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Idle A and B, walk A and B (they alternate: step, passing, step, passing), resting A and B, the wind-up and the attack, and ${ONE ? 'the work frames A and B' : "each trade's frames A and B"} are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk frames must have clearly different leg outlines. ${WIDE || ONE ? 'In the wide boxes the character stands in the left half and the reach, tool or small object fills the right half.' : 'The attack stands in the left half of its wide box with the reach filling the right half.'}
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up so it fits whole inside the box, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${SPRITE.mini}
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.`;
};
const promptCols = (sp, ck) => {
  const [[s1, w1]] = W8[ck];
  return `The reference image is this character's splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} twelve animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn twelve times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height. Every row is the same: three narrow boxes, then one wide box as wide as two narrow ones, so the box lines line up in columns down the whole image.
Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 victory, ${sp.poses.cheer}; 4 (wide) at their trade, frame A, the start of the motion.
Middle row, left to right: 5 walk frame A, ${STEP('left')}; 6 walk frame B, ${PASSING}; 7 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 8 (wide) the same trade, frame B, the end of the motion.
Bottom row, left to right: 9 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 10 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed; 11 attack wind-up, the moment before the blow of the attack in box 12, the weapon or arm drawn back; 12 (wide) attack to the right, ${sp.poses.attack}.
The trade: ${w1}. The work frames show only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Idle A and B, walk A and B (they alternate: step, passing, step, passing), resting A and B, the wind-up and the attack, and the work frames A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk frames must have clearly different leg outlines. In the wide boxes the character stands in the left half and the reach, tool or small object fills the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up so it fits whole inside the box, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${SPRITE.mini}
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.`;
};

const promptFour = (sp, ck) => {
  const [[s1, w1]] = W8[ck];
  return `The reference image is this character's splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} eleven animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn eleven times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height. Top row: four narrow boxes. Middle row: four narrow boxes. Bottom row: two narrow boxes, then one wide box as wide as two narrow ones.
Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 walk frame A, ${STEP('left')}; 4 walk frame B, ${PASSING}.
Middle row, left to right: 5 victory, ${sp.poses.cheer}; 6 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 7 at their trade, frame A, the start of the motion; 8 the same trade, frame B, the end of the motion. The trade: ${w1}. The work frames show only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Bottom row, left to right: 9 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 10 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed; 11 (wide) attack to the right, ${sp.poses.attack}.
Idle A and B, walk A and B (they alternate: step, passing, step, passing), resting A and B, and the work frames A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk frames must have clearly different leg outlines. The attack stands in the left half of its wide box with the reach filling the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up so it fits whole inside the box, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${SPRITE.mini}
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.`;
};

const promptSwap = (sp, ck) => {
  const [[s1, w1], [s2, w2]] = W8[ck];
  return `The reference image is this character's splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} fourteen animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn fourteen times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height. Top row: five narrow boxes. Middle row: five narrow boxes. Bottom row: three narrow boxes, then one wide box as wide as two narrow ones.
Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 walk frame A, ${STEP('left')}; 4 walk frame B, ${PASSING}; 5 victory, ${sp.poses.cheer}.
Middle row, left to right: 6 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 7 ${s1.toLowerCase()} frame A, the start of the motion; 8 ${s1.toLowerCase()} frame B, the end of the motion; 9 ${s2.toLowerCase()} frame A, the start of the motion; 10 ${s2.toLowerCase()} frame B, the end of the motion. The trades: ${w1}; ${w2}. The work frames show only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Bottom row, left to right: 11 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 12 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed; 13 attack wind-up, the moment before the blow of the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, ${sp.poses.attack}.
Idle A and B, walk A and B (they alternate: step, passing, step, passing), resting A and B, the wind-up and the attack, and each trade's frames A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk frames must have clearly different leg outlines. The attack stands in the left half of its wide box with the reach filling the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up so it fits whole inside the box, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${SPRITE.mini}
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.`;
};


const MODEL = 'gpt-image-2.5-sunburst';
const [ck] = process.argv.slice(2);
if (!SP[ck]) { console.error('usage: node gen8.mjs <wolf|alch>'); process.exit(1); }
const mode = 'sprites', size = WIDE ? '1280x1360' : FOUR ? '1024x1024' : '1280x1024', q = 'medium', tag = `${WIDE ? 'r8w' : ONE ? 'r8o' : SWAP ? 'r8s' : FOUR ? 'r8f' : COLS ? 'r8c' : 'r8'}-mini-${ck}${process.env.SPLASHQ === 'medium' ? '-medsplash' : ''}${process.env.TAG ? '-' + process.env.TAG : ''}`; // SPLASHQ=medium: the medium splash supplied
const p = COLS ? promptCols(SP[ck], ck) : FOUR ? promptFour(SP[ck], ck) : SWAP ? promptSwap(SP[ck], ck) : prompt(SP[ck], ck);
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const t0 = Date.now();
let r;
if (mode === 'splash') r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: MODEL, prompt: p, size, quality: q, n: 1 }) });
else {
  const fd = new FormData();
  fd.append('model', MODEL); fd.append('prompt', p); fd.append('size', size); fd.append('quality', q);
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', `r7-splash-${ck}${process.env.SPLASHQ === 'medium' ? '-med' : ''}.png`))], { type: 'image/png' }), 'splash.png');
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
