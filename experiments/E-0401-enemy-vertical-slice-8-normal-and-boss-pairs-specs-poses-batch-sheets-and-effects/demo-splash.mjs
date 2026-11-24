// E-0401 demo (D-1103 point 275): a boss splash alone (no faces column), with the enemy focus: a threat aimed at the viewer, who is
// the squad. Five bosses, synchronous API (the designer's ask: "demo first with like 4-5 splashes. just use synchronous api").
//   node demo-splash.mjs prompts   -> writes demo/<id>-prompt.txt only
//   node demo-splash.mjs run       -> draws demo/<id>.png (gpt-image-2.5-sunburst medium, 1024x1024 since point 284), logs cost.json
// The Subject, Writing, Style and Rendering lines are the mercs' (E-0206 via prompt.mjs splashPrompt); the Use, Mood, Splash, Light
// and Background lines are the enemy's. The background is the API's real transparency (point 283).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splashPrompt } from './prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const SPECS = JSON.parse(fs.readFileSync(path.join(here, 'specs.json'), 'utf8'));
const out = path.join(here, 'demo'); fs.mkdirSync(out, { recursive: true });

// The type's cast colour (Enemy Concepts) rims the boss, its sign.
const RIM = { Greenskins: 'storm yellow-green (#d8e04a)', Inquisitors: 'holy gold (#f0c24a)', Slimes: 'acid green (#a8f03c)', Dragons: 'ember orange (#ff8a3c)' };
// E-0403's rows carry their type's cast colour as `rim` (quotas.json), so every type has one.
const rim = (t, sp) => { if (sp?.rim) return sp.rim; if (!RIM[t]) throw new Error('no rim colour for the type ' + t + ' (add it to RIM)'); return RIM[t]; };
// Each boss's hostile look and its splash pose toward the viewer, by its type's menace (Greenskins brutal joy, Inquisitors cold
// contempt, Slimes predatory hunger).
// The personality is its traits only (as the sprite call), so a habit ("strokes her small slimes like pets") adds no friendly beat or
// extra creature; `traits` gives a boss a hostile set where its spec's reads warm.
export const DEMO = {
  'gs-warchief': {
    expression: 'roaring a challenge at the viewer, the tusks bared, the brows down, the red eyes locked on the viewer',
    pose: 'striding forward toward the viewer, the great axe swung up onto his right shoulder, the left hand reaching out toward the viewer with the fingers curled to grab, the head and shoulders leaning in' },
  'gs-bombking': {
    traits: 'mad, cruel, reckless',
    face: ['a wide toothy grin', 'a wide mouth of sharp teeth'],
    expression: 'a wild-eyed snarl of malice, the teeth bared, the eyes fixed on the viewer',
    pose: 'landing in a wide crouch toward the viewer, the big bomb drawn back in his right hand ready to throw at the viewer, the lit fuse-staff held upright in his left, the cape flying' },
  'iq-grandinquisitor': {
    expression: 'cold contempt: looking down her nose at the viewer, the eyes narrowed, the lips pressed in a hard, cruel line',
    pose: 'standing tall, the body and face square to the viewer, the robe and skirt swirling, the sunburst staff raised high in her left hand, the right hand pointing straight at the viewer in judgement' },
  'sl-longspitter': {
    expression: 'all three mouths gaping wide and hungry toward the viewer, both eyes fixed on the viewer',
    pose: 'the stalk reared up and curved like a cobra over its wide base, the top bent down toward the viewer so both eyes and the topmost mouth face the viewer, all three mouths open, drips falling' },
  // Point 276: the long spitter's stalk with three mouth-holes drew a goofy cartoon; two new directions, each naming its look.
  'sl-longspitter-a': {
    base: 'sl-longspitter',
    spec: { name: 'acid serpent', details: 'a few old bones deep inside the body', body: 'a towering serpent of dense, deep-toned acid-green jelly: a long, thick, muscular serpent body coiled on a spreading pool of acid, rising like a cobra with a wide flared hood, one great maw lined with rows of glassy fangs, two narrow glowing yellow eyes above the maw, a bright acid core glowing deep inside the body',
      face: 'the head a broad wedge under the flared hood, two narrow eyes burning yellow with slit pupils', gear: 'nothing held: it spits acid from its maw' },
    look: 'A monstrous, terrifying creature design: a lethal predator with a strong clear silhouette, convincing weight and anatomy, deep dark shadows and real menace, drawn as seriously as a raid boss; no gore.',
    expression: 'a cold, terrifying predator\'s stare, the great maw gaping wide at the viewer, hissing, acid dripping from the fangs',
    pose: 'reared high like a striking cobra over its coiled body, the hood flared wide, the head lowered toward the viewer, ready to spit' },
  'sl-longspitter-b': {
    base: 'sl-longspitter',
    spec: { name: 'jelly wyrm', details: 'gold flecks drifting deep in the jelly', colors: ['emerald green', 'gold', 'deep teal'], body: 'a towering wyrm of dense, deep-toned emerald jelly: a sleek serpent body rising from a pool of its own jelly, a tall crest of jelly spines along the back like a fin, a long elegant head with a fanged jaw, an inner light glowing within the jelly like stained glass, a bright gold-green core glowing at the heart',
      face: 'the head long and elegant, two large glowing gold eyes with slit pupils', gear: 'nothing held: it spits acid from its jaws' },
    look: 'A cool, stunning creature design: majestic and dangerous, sleek, elegant shapes with a strong clear silhouette, drawn as seriously as a raid boss; no gore.',
    expression: 'the fanged jaw open toward the viewer, the gold eyes narrowed and fixed on the viewer',
    pose: 'rising tall in an S-curve over its pool, the crest raised, the head lowered toward the viewer, acid gathering in the open jaw' },
  // Point 283: the dragon boss of the drake's pair (specs.json dr-elder), drawn transparent.
  'dr-elder': {
    expression: 'a majestic, merciless stare down at the viewer, the jaws parted over the long fangs, embers glowing in the throat',
    pose: 'rearing high on its hind legs, the huge wings spread wide, the head lowered toward the viewer, one clawed foreleg reaching toward the viewer' },
  // Point 285: four dragon boss designs for the designer's pick (each a spec override of dr-elder; fire is the type's breath throughout).
  'dr-v1': { base: 'dr-elder', // the elder flame dragon, as drawn, with the type's rim colour fixed
    expression: 'a majestic, merciless stare down at the viewer, the jaws parted over the long fangs, embers glowing in the throat',
    pose: 'rearing high on its hind legs, the huge wings spread wide, the head lowered toward the viewer, one clawed foreleg reaching toward the viewer' },
  'dr-v2': { base: 'dr-elder', spec: { name: 'Obsidian magma dragon',
      body: 'a colossal body of black volcanic stone scales on four massive clawed legs, glowing molten lava running in the cracks between its scales, great leathery wings edged with cooling rock, a long tail ending in a jagged basalt club',
      face: 'a heavy armoured head with a jaw like a cave mouth, a crown of broken black horns, eyes like white-hot coals', details: 'smoke rising from its back, a glow of magma deep in its open throat',
      colors: ['obsidian black', 'molten orange', 'ash grey'],
      look: 'A monstrous, terrifying creature design: a living volcano of a dragon with a strong clear silhouette, immense weight and real menace, drawn as seriously as a raid boss; no gore.' },
    expression: 'a low, terrifying snarl, the white-hot eyes fixed on the viewer, magma glowing between the bared fangs',
    pose: 'crouched low on all four legs and stalking toward the viewer, the head thrust forward and down at the viewer, the wings half raised behind like a cloak' },
  'dr-v3': { base: 'dr-elder', spec: { name: 'Crimson wyvern',
      body: 'a sleek crimson body: two powerful taloned legs, the wings its arms with clawed wing-hands, a lean muscular body built for speed, a long whip-like tail with a blade-shaped tip',
      face: 'a narrow, angular head with swept-back horns like blades, a long fanged snout, piercing amber eyes', details: 'black stripes along its flanks like a raptor\'s', personality: 'fast, cruel, relentless',
      colors: ['crimson', 'black', 'amber'],
      look: 'A cool, stunning creature design: a sleek aerial predator, fast and lethal, with a sharp, elegant silhouette and convincing anatomy, drawn as seriously as a raid boss; no gore.' },
    expression: 'a piercing predator\'s glare at the viewer, the jaws open in a screech',
    pose: 'landing before the viewer, the great wings flared wide and back, the talons reaching forward, the jaws open, the tail whipping behind' },
  'dr-v4': { base: 'dr-elder', spec: { name: 'Gold-armoured dragon king',
      body: 'a towering body rearing on powerful digitigrade hind legs, a long neck and a deep chest, deep red scales under ornate plates of gold armour on the chest and shoulders, vast wings with gold-tipped spines, a long tail wrapped in gold rings',
      face: 'a regal horned head ringed with tall golden horns, a long fanged jaw, calm burning gold eyes', details: 'gems set in its armour plates',
      colors: ['royal red', 'gold', 'black'],
      look: 'A majestic, stunning creature design: an ancient dragon king of immense pride and power, with a strong clear silhouette, drawn as seriously as a raid boss; no gore.' },
    expression: 'a calm, contemptuous, regal look down at the viewer, a thin curl of flame at the corner of the jaw',
    pose: 'rearing tall, the wings raised high and spread behind it, one clawed foreleg raised toward the viewer, the long neck arched and the head high' },
  'sl-queen': {
    traits: 'regal, cruel, possessive',
    expression: 'a cold, cruel stare, the lips curled back in contempt, the eyes fixed on the viewer as on prey',
    pose: 'rising tall from her jelly mound and leaning forward toward the viewer, the sceptre held out toward the viewer in her right hand, the left hand reaching toward the viewer with the fingers curled to seize, the slime hair flowing' },
};

const line = (text, head) => text.split('\n').find(l => l.startsWith(head + ':'));
// A body with no feet (a slime, or the queen's jelly mound) is framed to its base; a jelly body is opaque to the background (it keys
// out), and its rendering names jelly, not muscle, cloth and fur.
const blob = sp => sp.jelly || (!sp.people && sp.type === 'Slimes'); // a jelly body: a slime (point 283: a dragon is not one)
// The clear band names only what the figure has (the cold read: "wingtips, tail" on a figure with neither invites them).
const reach = sp => { const b = `${sp.body ?? ''} ${sp.gear ?? ''}`; return [/\bwing/i.test(b) && 'the wingtips', /\btail\b/i.test(b) && 'the tail', 'the reaching limbs and weapon'].filter(Boolean).join(', '); };
export function bossSplashPrompt(sp, d) {
  // Point 286: a monster may be fearsome, cool or attractive (a muscular dragon); its spec chooses.
  let merc = splashPrompt({ ...sp, tone: sp.people ? sp.tone : (sp.tone ?? 'fearsome'), face: Array.isArray(d.face) ? sp.face.replace(...d.face) : sp.face, expression: d.expression, personality: d.traits ?? sp.personality.split(';')[0] });
  const look = d.look ?? sp.look;
  if (look) merc = merc.replace('A cool, fearsome monster drawn with clean, appealing shapes, never grotesque: no gore.', look);
  const beast = !sp.people; // no face or chest: the eyes and mouths are its face
  const ends = blob(sp) ? 'the top of the head to the bottom of its base' : 'head to feet';
  return [
    'Use: a boss enemy\'s splash art for a Japanese anime mobile gacha game: one full-body illustration of the boss alone, facing the viewer, who is the player\'s squad it is about to fight (the squad is never drawn).',
    line(merc, 'Subject'),
    sp.people ? 'Mood: a villain meeting the heroes: dangerous, hostile and in command, the threat aimed straight at the viewer; still attractive and appealing, never ugly or grotesque; no friendly smile and no flirting.'
      : 'Mood: a monster meeting the heroes: dangerous, hostile and in command, the threat aimed straight at the viewer.',
    `Splash: the whole figure from ${ends} inside the image, large, seen from a full-body distance with the camera a little below ${beast ? 'the middle of the figure' : 'chest height'} so the boss looms over the viewer, a clear band of empty background on every side: above the head, below the ${blob(sp) ? 'base' : 'feet'}, and beyond ${reach(sp)}, ${beast ? `${/no mouth|mouthless/i.test(sp.face ?? '') ? 'the head and eyes' : 'the head, eyes and jaws'} fully visible and turned` : 'the face fully visible and turned'} toward the viewer; ${d.pose}.`,
    `Light: a strong rim light in ${rim(sp.type, sp)} on the figure's own edges, no glow or halo around it.`,
    ...(blob(sp) ? ['The jelly is dense and deep-toned, glossy, lit from inside by its own glow, and solid against the background: the background never shows through it.'] : []),
    ...(sp.people && !sp.jelly ? ['The clothes are whole and undamaged.', 'Every layer the outfit names is drawn in full and opaque.'] : []),
    line(merc, 'Writing'),
    line(merc, 'Style').replace(' and a strong rim light on the splash', ''),
    beast && !blob(sp) ? line(merc, 'Rendering').replace('muscles, cloth and leather, textured strokes on hair and fur', /\bwing/i.test(sp.body ?? '') ? 'muscles, scales, horns and wing membranes' : 'its own hide, shell, joints and plates') : blob(sp) ? line(merc, 'Rendering').replace('muscles, cloth and leather, textured strokes on hair and fur', 'the jelly\'s folds and curves, glossy highlights on the jelly').replace('dense ink hatching', 'ink hatching') : line(merc, 'Rendering'),
    `Background: transparent behind the figure, with no frame, border or card; the image holds only the boss${blob(sp) && beast ? ' (its body and the pool it rises from) and the acid dripping from its jaws' : beast ? (/flame|ember|smoke|fire/i.test(`${sp.body} ${sp.details}`) ? ', and only the small flame, embers or smoke its subject names' : ' and nothing else') : ' and what it holds'}.`,
  ].join('\n');
}

const main = import.meta.url === new URL(`file://${process.argv[1]}`).href; // imported by sample-sheets.mjs: no prompts written, nothing drawn
const mode = main ? process.argv[2] : null;
export const specOf = id => ({ ...SPECS[DEMO[id].base ?? id], ...(DEMO[id].spec ?? {}) });
const only = process.argv.slice(3), ids = only.length ? only : Object.keys(DEMO);
if (main) for (const id of ids) fs.writeFileSync(path.join(out, `${id}-prompt.txt`), bossSplashPrompt(specOf(id), DEMO[id]));
if (mode === 'run') {
  const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
  const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
  const costFile = path.join(here, 'cost.json');
  const draw = async id => {
    if (fs.existsSync(path.join(out, `${id}.png`))) return console.log('done already', id);
    const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt: bossSplashPrompt(specOf(id), DEMO[id]), size: '1024x1024', quality: 'medium', n: 1, background: 'transparent', output_format: 'png' }) }); // points 283-284: real transparency, square
    const j = await r.json();
    if (!j.data) return console.log('failed', id, JSON.stringify(j.error ?? j).slice(0, 300));
    fs.writeFileSync(path.join(out, `${id}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
    // Point 284: a figure touching the image edge (alpha over 40 on an edge row or column, more than 6 px of it) is flagged; run again to redraw.
    const edge = execFileSync('python3', ['-c', `from PIL import Image; import numpy as np; a = np.asarray(Image.open('${path.join(out, id + '.png')}').convert('RGBA'))[..., 3] > 40; print(int(a[0].sum() + a[-1].sum() + a[:, 0].sum() + a[:, -1].sum()))`], { encoding: 'utf8' }).trim();
    if (+edge > 6) { fs.renameSync(path.join(out, `${id}.png`), path.join(out, `${id}-edge${Date.now() % 100000}.png`)); console.log('touches the edge (' + edge + ' px), set aside; redrawing once', id); return 'edge'; }
    const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
    log.push({ at: new Date().toISOString(), run: 'demo', tag: id, quality: 'medium', usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) });
    fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
    console.log('saved', id, '$' + price(j.usage).toFixed(4));
  };
  await Promise.all(ids.map(async id => { if (await draw(id) === 'edge') await draw(id); }));
}
