// E-0206 round 10 (gen10.mjs, from gen8.mjs promptSwap; designer, 2026-11-13: "lets do leisure and serious/angry (eg crossing arms) instead ... base1
// base2 walk1 walk2 victory | serious, damaged, leisure, work, work | rest1, rest2, wind up, attack (two wide)", then "yup last one is very very good.
// ok do the sprites"): 1280x1024 medium edits, the round-9 splash-plus-faces draw c (raw/r9-splashfaces-<char>-c.png) supplied; one trade (the first in
// specs-r8-work.json); the leisure pose from specs-r10.json.
// SUPPLY=splash (designer: "pls compare the sprites if you feed just the splash and if you feed both splash and faces. price and results."): supply only
// the splash panel cropped from draw c (raw/r9-splash-<char>-c.png, 756x1012) and drop the faces from the reference sentence; tags r10s-*.
//   node gen10.mjs <wolf|alch>   ->  raw/r10-mini-<char>[-TAG].png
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
const MINI = 'Sprites only: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, clearly a grown adult with an adult face and the same build (muscles, curves) as the splash; a thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.';
const hurtTears = (gender, furry) => gender === 'man'
  ? `sexy but safe for work: any garment over his chest bursts and rips open to show his ${furry === true ? 'furry ' : furry === 'scales' ? 'scaled ' : ''}chest; if he is bare-chested, his straps, wraps and belts tear instead; more tears on sleeves, pant legs and outer layers, and the crotch stays covered`
  : 'sexy but safe for work: rips on sleeves, hems, the midriff, thighs and outer layers, and the bust and hips stay fully covered';
const useLine = sp => `Use: one character's art sheet for a Japanese anime mobile gacha game${sp.furry === true ? ' with kemono (furry) heroes' : ''}:`;
const STEP = 'step: mid-stride walking to the right, the legs spread wide apart, the character\'s left leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs';
const PASSING = 'passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides';
const W8 = JSON.parse(fs.readFileSync(path.join(here, 'specs-r8-work.json'), 'utf8'));
const R10 = JSON.parse(fs.readFileSync(path.join(here, 'specs-r10.json'), 'utf8'));
// LAYOUT=r11 (designer: "ok i think the reason is because we put REST at bottom. lets try switching things around. try: base1, base2, serious, rest1,
// rest2 | walk1, walk2, leisure, victory, damaged, | work1, work2, wind up, attack (wide)"): tags r11-* / r11s-*.
const R11 = process.env.LAYOUT === 'r11';
const ROWS10 = (sp, ck, s1, w1) => `Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 walk frame A, ${STEP}; 4 walk frame B, ${PASSING}; 5 victory, ${sp.poses.cheer}.
Middle row, left to right: 6 serious: standing firm, both arms crossed over the chest, the weight on one leg, a hard stare to the right, the weapon slung on the back or planted beside them; 7 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 8 leisure, ${R10[ck].leisure}; 9 ${s1.toLowerCase()} frame A, the start of the motion; 10 ${s1.toLowerCase()} frame B, the end of the motion. The trade: ${w1}. The work and leisure frames show only the character, what they hold and at most one small object; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Bottom row, left to right: 11 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 12 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed; 13 attack wind-up, the moment before the blow of the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, ${sp.poses.attack}.
`;
const ROWS11 = (sp, ck, s1, w1) => `Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 serious: standing firm, both arms crossed over the chest, the weight on one leg, a hard stare to the right, the weapon slung on the back or planted beside them; 4 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 5 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed.
Middle row, left to right: 6 walk frame A, ${STEP}; 7 walk frame B, ${PASSING}; 8 leisure, ${R10[ck].leisure}; 9 victory, ${sp.poses.cheer}; 10 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}).
Bottom row, left to right: 11 ${s1.toLowerCase()} frame A, the start of the motion; 12 ${s1.toLowerCase()} frame B, the end of the motion; 13 attack wind-up, the moment before the blow of the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, ${sp.poses.attack}. The trade: ${w1}. The work and leisure frames show only the character, what they hold and at most one small object; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
`;
// LAYOUT=r12 (designer: "still misaligned and different heights. ok try this: base1, base2, leisure, rest, rest | serious, damaged, victory, work, work |
// walk, wwalk, wind up, attack (wide)"): tags r12*.
const R12 = process.env.LAYOUT === 'r12' || process.env.LAYOUT === 'r13';
// LAYOUT=r13 (designer: D-0566 "(3) ensure that serious poses depends on the merc, not all cross arms. (4) rest one can include eating, dozing off,
// etc.", then "trying out different poses for rest (eg wolfkin eating)"): the r12 layout with the serious and rest poses from specs-r13.json,
// REST=<variant>; tags r13-mini-<c>-<variant>.
const R13 = process.env.LAYOUT === 'r13';
const S13 = JSON.parse(fs.readFileSync(path.join(here, 'specs-r13.json'), 'utf8'));
const ROWS12 = (sp, ck, s1, w1) => `Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 leisure, ${R10[ck].leisure}; 4 resting frame A: sitting on the ground, relaxed and catching their breath, the weapon set down beside them; 5 resting frame B: the same sitting pose breathing out, the shoulders lowered, the head tilted and the eyes half closed.
Middle row, left to right: 6 serious: standing firm, both arms crossed over the chest, the weight on one leg, a hard stare to the right, the weapon slung on the back or planted beside them; 7 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 8 victory, ${sp.poses.cheer}; 9 ${s1.toLowerCase()} frame A, the start of the motion; 10 ${s1.toLowerCase()} frame B, the end of the motion. The trade: ${w1}. The work and leisure frames show only the character, what they hold and at most one small object; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Bottom row, left to right: 11 walk frame A, ${STEP}; 12 walk frame B, ${PASSING}; 13 attack wind-up, the moment before the blow of the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, ${sp.poses.attack}.
`;
const ROWS13 = (sp, ck, s1, w1) => { const r = S13[ck].rest[process.env.REST]; return `Top row, left to right: 1 idle frame A, full body in three-quarter view facing right, ${sp.poses.idle}; 2 idle frame B, the same stance breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted with the breath, a clearly visible change from frame A, like a classic tactics-RPG battle sprite; 3 leisure, ${R10[ck].leisure}; 4 resting frame A: ${r.pose}, ${r.a}; 5 resting frame B: the same pose, ${r.b}.
Middle row, left to right: 6 serious, ${S13[ck].serious}; 7 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)}); 8 victory, ${sp.poses.cheer}; 9 ${s1.toLowerCase()} frame A, the start of the motion; 10 ${s1.toLowerCase()} frame B, the end of the motion. The trade: ${w1}. The work, leisure and resting frames show only the character, what they hold and at most one small object; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile.
Bottom row, left to right: 11 walk frame A, ${STEP}; 12 walk frame B, ${PASSING}; 13 attack wind-up, the moment before the blow of the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, ${sp.poses.attack}.
`; };
const prompt = (sp, ck) => {
  const [[s1, w1]] = W8[ck];
  return `The reference image is this character's splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
${useLine(sp)} fourteen animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn fourteen times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height. Top row: five narrow boxes. Middle row: five narrow boxes. Bottom row: three narrow boxes, then one wide box as wide as two narrow ones.
${R13 ? ROWS13(sp, ck, s1, w1) : R12 ? ROWS12(sp, ck, s1, w1) : R11 ? ROWS11(sp, ck, s1, w1) : ROWS10(sp, ck, s1, w1)}Idle A and B, walk A and B (they alternate: step, passing, step, passing), resting A and B, the wind-up and the attack, and the work frames A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk frames must have clearly different leg outlines. The attack stands in the left half of its wide box with the reach filling the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up so it fits whole inside the box, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.
${STYLE}
${MINI}
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.`;
};
const MODEL = 'gpt-image-2.5-sunburst';
const [ck] = process.argv.slice(2);
if (!SP[ck]) { console.error('usage: node gen10.mjs <wolf|alch>'); process.exit(1); }
if (R13 && !S13[ck].rest[process.env.REST]) { console.error('REST must be one of', Object.keys(S13[ck].rest).join(', ')); process.exit(1); }
const size = '1280x1024', q = 'medium', tag = R13 ? `r13-mini-${ck}-${process.env.REST}` : `${R12 ? 'r12' : R11 ? 'r11' : 'r10'}${process.env.SUPPLY === 'splash' ? 's' : ''}-mini-${ck}${process.env.TAG ? '-' + process.env.TAG : ''}`;
const SPL = process.env.SUPPLY === 'splash';
let p = prompt(SP[ck], ck);
if (SPL) p = p.replace("this character's splash art (the large panel) and four face portraits (the column on the right)", "this character's splash art");
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const t0 = Date.now();
const fd = new FormData();
fd.append('model', MODEL); fd.append('prompt', p); fd.append('size', size); fd.append('quality', q);
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', SPL ? `r9-splash-${ck}-c.png` : `r9-splashfaces-${ck}-c.png`))], { type: 'image/png' }), 'splash.png');
const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
const j = await r.json();
const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0;
const costFile = path.join(here, 'cost.json'), log = JSON.parse(fs.readFileSync(costFile, 'utf8'));
log.push({ at: new Date().toISOString(), tag, model: MODEL, size, quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'out', u.output_tokens, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
