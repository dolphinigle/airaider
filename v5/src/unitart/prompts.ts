// D-1214, D-1213 (docs/design/unit-redraw.md section 4 steps 4-5): the two image prompts of the accepted v76 setup, each written whole:
// E-0206 prompt-final.mjs's fixed lines with E-0429's v76 changes (sep.mjs VARIANT=v76 for the splash and faces, sepsheet.mjs
// VARIANT=v76 for the sheet). D-1254 and D-1103 point 1400 cover splash staging. Change the wording only after a zero-context read (D-1214).

import sprite from './sprite-prompt.json';
import illustrationStyle from './illustration-style.json';
import type { ArtSpec } from './build';
import { aiSkill } from '../ai/prompts/common';
import { colourText as colorText, DEFAULT_FACES, DEFAULT_VIGNETTE } from './edits';

/** Points 1599, 1600, 1997: one opaque PNG, the full painted left panel and four portraits on flat magenta (cut.py keys them). */
export const SPLASH_SIZE = '1024x1024';
/** Call 2: images/edits on the template (separators and stand-ins, one file for every unit), with call 1's image as the look reference. */
export const SHEET_SIZE = '1280x1008';
/** t-v76.png with its clear px made flat magenta (#FF00FF; E-0462 t-K-mag.png): the sheet is drawn opaque on magenta (D-1103 point 1057). */
export const SHEET_TEMPLATE = 't-v76-mag.png';
/** v6's layout 2 (E-0646), the game's own sheet since point 2455. */
export const SPRITE_TEMPLATE = 't-v6-layout2.png';

/** prompt-final DEFAULT_FACES: a face the writer left out or that failed the check (D-1103 point 1083: in edits.ts, the card shows them). */
export { DEFAULT_FACES };
/** prompt-final WINDUP: the wind-up line when the written one failed the check. */
export const WINDUP = 'the moment before the attack in box 14, the weapon or arm drawn back';

// ── prompt-final's fixed lines ──
const STYLE = 'Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.';
const RENDER = 'Rendering: richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows.';
const ADULT = 'They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.';
const WHOLE = 'the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line';
const NO_TEXT = 'Writing: any lettering on a prop, label, tag, scroll, banner, sign, brand or tattoo is drawn as abstract squiggles or plain marks, so no readable letters, digits or characters appear anywhere.';
const SCALES = 'Scales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.';
/** D-1103 point 1057, E-0462 (magenta, no effects drawn): the sheet's ink line, its cut-out words dropped (the Background line asks for
 *  the outline against the magenta), then the Effects line (the game's particles draw every effect) and the magenta Background line, last. */
const INK_SHEET = 'Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes.';
const NO_FX = 'Effects: every cell shows only the character and what it holds. Draw no spell, magic, glow, aura, burst, slash trail, motion line, impact flash, sparks, smoke, projectile trail or any other effect anywhere; attacks are shown by the pose and the weapon alone, and the game adds every effect later.';
const MAGENTA = 'Background: every cell\'s background is one plain, flat, pure magenta (#FF00FF), with nothing else behind the figure; every figure, with everything it holds, is enclosed by a continuous, bold, solid near-black (#000000 to #1A1A1A) outline that separates it from the magenta all the way round; the character, its clothes and items use no magenta (#FF00FF) and no near-magenta hot pink.';
// D-1103 pts 1797, 1802. Keep the style independent of the pose instructions.
const MINI = `Style: ${sprite.style.proportions} ${sprite.style.rendering}`;
const IDLE_A = 'full body in three-quarter view facing right';
const STEP = 'step: mid-stride walking to the right, the legs spread wide apart, the character\'s left leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs';
const PASSING = 'passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides';
const PROPS = 'The leisure and rest cells show only the character, what they hold and at most one small object: the game places them on a building tile that brings the furniture and the room. The work cells draw the work props their lines name (an anvil, a water trough, a heap of sand, a chopping stump) at full size, standing on the cell\'s bottom edge in front of or beside the character, inside the cell.'; // the designer 2026-12-20: the work pose has its building's props

// ── the subject, from the spec ──
const COVERS: [string, RegExp][] = [['bodice', /\bbodice\b/], ['band', /\b(breast|chest)[- ]?band\b|\bbandeau\b/], ['shorts', /\bshorts\b/], ['leggings', /\bleggings\b/], ['underskirt', /\bunderskirt\b|\bunder-kimono\b/], ['hose', /\bhose\b/]];
/** Every layer the outfit names is drawn, the covering under-layers by name (only the ones this outfit has). */
const layers = (sp: ArtSpec): string => {
  const c = (sp.clothes ?? '').toLowerCase(), have = COVERS.filter(([, re]) => re.test(c)).map(([n]) => n);
  const list = have.length ? `, the ${have.join(have.length > 2 ? ', the ' : ' and the ').replace(/, the ([^,]*)$/, ' and the $1')} included` : '';
  return `every layer the outfit names is drawn in full and opaque${list}${have.includes('shorts') ? ', the shorts cut with legs over the upper thigh' : ''}.`;
};
const kemono = (sp: ArtSpec) => (sp.furry ? ' with kemono (furry) heroes' : '');
const ANTHRO: Record<string, string> = { wolfkin: 'anthro wolf', catkin: 'anthro cat' };
const PERSONA_TEXT: Record<string, string> = { 'bishop cynic': 'bad-boy cynic', lecher: 'charming flirt' };
const HUMAN_RACES = ['northerner', 'westerner', 'easterner', 'southerner'];
// a human race says its people in the subject, from the face line's opener ("a Persian face: ..." -> ", a Persian man,")
const people = (sp: ArtSpec) => { const m = HUMAN_RACES.includes(sp.race) && /^(an? [^:,;]+?) face\b/i.exec(sp.face ?? ''); return m ? `, ${m[1]} ${sp.gender},` : ''; };
const who = (sp: ArtSpec) => `an attractive ${sp.name.toLowerCase()}${sp.furry === true && ANTHRO[sp.race] ? `, an ${ANTHRO[sp.race]} ${sp.gender},` : people(sp)} with ${sp.body}`;
const persona = (sp: ArtSpec) => (sp.persona ? (PERSONA_TEXT[sp.persona.toLowerCase()] ?? sp.persona.toLowerCase()) + ' archetype, ' : '');
const subjectFull = (sp: ArtSpec, separateGear: boolean) => `${who(sp)}; ${sp.face}; ${sp.expression}; personality: ${persona(sp)}${sp.personality}; ${sp.details}; ${separateGear ? '' : `wearing ${sp.clothes}; carrying ${sp.gear}; `}${sp.thrall ? `clothing colors (the rags only): ${colorText(sp.colors)}; the skin, fur, scales, hair and eyes keep their own natural colors, as vivid and saturated as any free character's` : `color scheme: ${colorText(sp.colors)}`}`; // D-1103 point 1519 (the designer: "do thralls have muted colors only? like for example for dragonkin, no green, red?"): the undyed palette is the rags', never the body's
/** D-0835: the sprite call leaves the bulge phrase out. */
export const noBulge = (c: string) => c
  .replace(/\s*(?:whose crotch area bulges(?: out big and heavy)?|with a huge, heavy bulge at the crotch that strains the cloth|the crotch bulging out huge and heavy),\s*hiding an? (?:large|massive|very large) genital inside it, smooth and rounded, never outlining its shape,?/gi, ',')
  .replace(/,\s*,/g, ',').replace(/\s+,/g, ',').replace(/,(\s*)$/, '');
const subjectShort = (sp: ArtSpec, separateGear: boolean) => `${who(sp)}; ${sp.face}; ${persona(sp)}${sp.personality.split(';')[0]}${separateGear ? '' : `; wearing ${noBulge(sp.clothes)}; carrying ${sp.gear}`}`;
// a human-faced man keeps his own facial hair in every cell
const FACIAL_HAIR = /\b(beard|moustache|mustache|stubble|goatee|sideburns)\b/i;
const manFace = (sp: ArtSpec) => {
  if (sp.gender !== 'man' || sp.furry === true || sp.furry === 'scales') return '';
  const fh = (sp.face ?? '').split(/,\s*/).filter(x => FACIAL_HAIR.test(x) && !/clean-shaven|\bhead\b|\bscalp\b/i.test(x));
  return fh.length ? ` In every cell, the hurt cell and the walk included, he keeps the splash's face with ${fh.join(' and ')}.` : '';
};
// a tail the body line names is said once for all cells
const tailLine = (sp: ArtSpec) => {
  const m = /\b(an? [^,;]*?\btail)\b/i.exec(sp.body ?? '');
  return m && !/pony ?tail|hair/i.test(m[1]!) ? ` ${sp.gender === 'woman' ? 'Her' : 'His'} ${m[1]!.replace(/^an? /i, '')} shows clearly in every cell, out from under any cloak, cape or coat.` : '';
};
const ragged = (sp: ArtSpec) => /\b(torn|tattered|ragged|frayed|shredded|scorched|slashed)\b/i.test(sp.clothes);
const hurtTears = (sp: ArtSpec) => sp.gender === 'man'
  ? `sexy but safe for work: any garment over his chest bursts and rips open to show his chest${sp.furry === true ? ', covered in the same thick fur as the rest of him (fur under the tears, never bare skin)' : sp.furry === 'scales' ? ', covered in the same scales as the rest of him (scales under the tears, never bare skin)' : ''}; if he is bare-chested, his straps, cords and wraps tear instead, and the belt that holds up his lower garment stays fastened; more tears on sleeves, pant legs and outer layers, and the trousers, shorts or loincloth stay whole and in place from the belt to mid-thigh`
  : 'sexy but safe for work: a few rips on the sleeves, the outer layer (coat, cloak, cape, sash) and the stockings or trouser legs below the knee, scuffs on the boots; the top stays whole, opaque and in place over the bust, and the skirt or dress, the shorts, leggings or underskirt under it, and any trousers stay whole and opaque from the waist to the knee';
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Historical catalog descriptions named fragments or fades to stage cut-out splashes.
// Keep their place and prop details and let the current panel layout supply the framing.
function fullSplashSetting(vignette: string | undefined): string {
  return vignette?.trim()
    .replace(/^a small vignette of |^a (?:small|wide) fragment of /i, '')
    .replace(/^a small (.+?) vignette with /i, 'a $1 with ')
    .replace(/\b(?:fragment|vignette) (?=with |behind )/gi, '')
    .replace(/\s+fading out (?:before|around)\s+/gi, ' beside ')
    .replace(/,?\s+fading at the sides\b/gi, '')
    .replace(/[.;]+$/, '')
    || DEFAULT_VIGNETTE;
}

export const OPAQUE_SPLASH = 'opaque-panel-v1';
export const FULL_SPLASH_BACKGROUND = 'Background: opaque painted scene across the entire left panel, reaching all four edges. Transparent space surrounds and separates the four portraits on the right.';

// D-1103 point 1806, E-0589. The four portrait crops share a view independently of the splash action.
const PORTRAIT_ANGLE = 'In all four portraits, keep the head level and turned 15° toward the left edge of the image, both eyes visible.';
const LIVE_SPLASH_STYLE = Object.values(illustrationStyle).join('\n');
/** What the race shows, said for the picture (E-0564 KINW and LOOKS): a furry or scaled man's kind, a human-skinned kin's ears and tail, tusks, an elf's ears. */
const KIND: Record<string, [string, string]> = { wolfkin: ['a furry anthro wolf', 'human-skinned, with wolf ears and a wolf tail'], catkin: ['a furry anthro cat', 'human-skinned, with cat ears and a cat tail'],
  dragonkin: ['a fully scaled anthro dragon', 'human-skinned, with dragon horns, a few scales and a thick scaled tail'], elf: ['', 'pointed ears'], orc: ['', 'with tusks'] };
/** E-0564's body words by body type: the build in full in every splash prompt (points 1764, 1767); build.ts puts them in the look's body line. */
export const BODY_LOOK: Record<'man' | 'woman', Record<string, string>> = {
  man: { bara: 'a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs', hunk: 'an athletic hunk build: hard muscle, sculpted abs, strong shoulders, a narrow waist',
    musclegut: 'a heavy musclegut build: big muscles with a big round belly, heavy shoulders, thick forearms', bear: 'a huge bear build: a broad barrel chest, thick arms, a heavy soft middle',
    chubby: 'a chubby build: a big soft belly, full cheeks, little visible muscle', lean: 'a lean build: wiry muscle, long limbs', slender: "a slender build: long legs, a narrow waist, a dancer's light muscle", mature: 'a mature build: an older, solid, strong body' },
  woman: { slender: 'a tall, willowy build: long legs, a narrow waist, light muscle', curvy: 'a curvy hourglass build: a full bust, a clear waist, round hips', voluptuous: 'a voluptuous build: a very full bust, wide hips, soft strong thighs',
    athletic: 'an athletic build: toned, sporty muscle, firm shoulders, strong thighs', thick: 'a heavy-set, soft build: a round belly, broad hips and thighs' },
};
const an = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const bare = (s: string | undefined) => (s ?? '').trim().replace(/[.;\s]+$/, ''), end = (s: string | undefined) => bare(s) + '.';
/** D-1103 point 2023: an elf's ears are "pointed ears", never a word for their length (an older look's "long pointed ears" too). */
export const elfEars = (s: string): string => s.replace(/\b(?:(?:very|long|longer|slender|slim|narrow|tapering|tapered|elongated|large|big),? )+(?=(?:upswept |drooping |sweeping )?(?:pointed|elven|elf) ears?\b)/gi, '')
  .replace(/\b(pointed|elven|elf),? (?:(?:very|long|slender|slim|narrow),? )+(?=ears?\b)/gi, '$1 ');
const EARS = /\b(?:pointed|elven|elf) ears?\b|\bear tips?\b/i;
/** Whether `a` already says all of `b`'s words. */
const same = (a: string, b: string) => { const n = (x: string) => x.toLowerCase().split(/[^a-z]+/).filter(w => w && !/^(?:an?|the|his|her|with|and)$/.test(w)), have = new Set(n(a)); return n(b).every(w => have.has(w)); };

/** A beast man's own animal and a dragonkin's own tail are named (E-0625, E-0629, E-0631, E-0632): "a furry anthro cat" drew every man a house cat, "a thick dragon tail" gave everyone the same. */
const beastOf = (sp: ArtSpec) => (sp.furry === 'scales' ? `a fully scaled anthro ${/croc/i.test(sp.animal ?? '') ? 'crocodile' : /tyranno|t-?rex/i.test(sp.animal ?? '') ? 'tyrannosaurus rex' : 'dragon'}` : `a furry anthro ${sp.animal}`);
function kindOf(sp: ArtSpec): string | undefined {
  if (sp.furry === 'scales') { const b = beastOf(sp); return b + (b.endsWith('crocodile') ? ', a crocodile man' : b.endsWith('rex') ? ', a dinosaur man' : ''); }
  if (sp.furry && sp.animal) return beastOf(sp);
  return sp.race === 'dragonkin' && sp.tail ? `human-skinned, with dragon horns and ${sp.tail}` : KIND[sp.race]?.[sp.furry ? 0 : 1];
}
/** The scales line of a scaled man: his own tail, his horns a matched pair (one line drew a single horn), a beast's head and never a man's flat face. */
function scalesLine(sp: ArtSpec): string {
  const look = `${sp.face} ${sp.details}`, horned = /\b(horns|antlers)\b/i.exec(look), b = beastOf(sp);
  return SCALES.replace('a fully scaled anthro dragon', b).replace('a thick dragon tail', bare(sp.tail) || 'a thick dragon tail')
    + (horned && !/no horns|snapped|broken|\bstump|\bstub\b/i.test(look) ? ` He has two matching ${horned[1]!.toLowerCase()}, one on each side of his head.` : '')
    + ` His head is a beast's head: a full, heavy ${b.endsWith('crocodile') ? 'snout' : 'muzzle'} juts out well in front of his eyes.`;
}
/** "swept back horns" alone were drawn as a goat's. */
const dragonHorns = (s: string): string => s.split(/(?<=[,;])/).map(c => (/dragon horn|no horns|bull|bison|buffalo|\box\b|yak|aurochs|\bram\b|antler|stag/i.test(c) ? c : c.replace(/\b(horns?)\b/i, 'dragon $1'))).join('');

/** Who is drawn, once: the name without its race, the race, what it shows, the look, the marks, the build in full. */
function whoIsIt(sp: ArtSpec): string {
  const human = HUMAN_RACES.includes(sp.race), elf = sp.race === 'elf', fix = elf ? elfEars : (x: string) => x;
  const folk = human ? people(sp).replace(/^, |,$/g, '') : '';
  const race = human ? folk || `a ${sp.gender}` : `${an(sp.race)} ${sp.gender}`;
  const name = sp.name.toLowerCase().replace(/^(?:elf|orc|catkin|catfolk|wolfkin|dragonkin|(?:northerner|westerner|easterner|southerner)(?: human)?) (?=\S)/, '');
  let face = fix(bare(sp.face)), marks = fix(bare(sp.details));
  if (folk) face = face.replace(/^an? [^:,;]+? face\s*(?:[:,;]|with\b)\s*/i, ''); // the race just said it
  if (same(face, marks)) marks = '';
  if (elf && EARS.test(face)) marks = marks.split(/,\s*/).filter(x => !EARS.test(x)).join(', '); // the ears once
  const kind = elf && EARS.test(`${face} ${marks}`) ? undefined : kindOf(sp);
  if (sp.furry === 'scales') { face = dragonHorns(face); marks = dragonHorns(marks); }
  let build = bare(sp.body);
  const words = BODY_LOOK[sp.gender === 'woman' ? 'woman' : 'man'][sp._sheet?.body ?? ''];
  if (words && build.startsWith(`${words}, `) && same(face, build.slice(words.length))) build = words; // the skin the face just named
  if (sp._cover) { // a build under closed clothes or armour is said to be covered, its abs left out (point 1988)
    const his = sp.gender === 'woman' ? 'her' : 'his', arms = /\b(sleeveless|short[- ]sleeve\w*|bare[^,;]{0,12} (?:arms|legs|calves|shins)|(?:arms|legs|calves|shins) bare|baring|shorts)\b/i.test(sp.clothes);
    const note = sp._cover === 'armour' ? ', all under the closed armour' : arms ? `, ${his} chest and belly covered by ${his} clothes` : `, all covered by ${his} clothes`;
    const tone = words && build.startsWith(words) ? build.slice(words.length).split(/,\s*/).filter(x => x && !/\b(chest|belly)\b/i.test(x)) : []; // nor the fur of a covered chest
    build = words && build.startsWith(words) ? [words.replace('sculpted abs, ', '') + note, ...tone].join(', ') : build + note;
  }
  return `An attractive ${name}, ${race}${kind ? `, ${kind}` : ''}${sp.furry ? ':' : ';'} ${[face, marks, build].filter(Boolean).map(x => x.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())).join('; ')}.`;
}

const HUE = /\b(?:black|white|gr[ea]y|brown|red|orange|yellow|gold(?:en)?|green|teal|blue|purple|violet|pink|crimson|scarlet|indigo|cream|ivory|navy|beige|tan|plum|charcoal|silver)\b/i;
/** A hex as a plain colour word. */
export function plainHue(hex: string): string {
  const n = /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : NaN; if (Number.isNaN(n)) return '';
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(x => x / 255) as [number, number, number], mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn, l = (mx + mn) / 2;
  const s = c ? c / (1 - Math.abs(2 * l - 1)) : 0, h = !c ? 0 : (60 * (mx === r ? (g - b) / c : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) + 360) % 360;
  if (l < .1) return 'black'; if (l > .93) return 'white';
  if (s < .12) return l < .2 ? 'black' : l < .4 ? 'dark grey' : l < .72 ? 'grey' : l < .85 ? 'pale grey' : 'white';
  const w = h < 12 || h >= 325 ? (l > .7 ? 'pink' : 'red') : h < 40 ? (l > .78 ? 'cream' : s < .3 && l > .55 ? 'beige' : l < .45 || s < .5 ? 'brown' : 'orange') : h < 66 ? (l > .78 ? 'cream' : s < .5 ? (l > .55 ? 'beige' : 'brown') : 'yellow') : h < 172 ? 'green' : h < 200 ? 'teal' : h < 255 ? 'blue' : h < 295 ? 'purple' : 'pink';
  return l < .27 ? `dark ${w}` : l > .75 && !/cream|pink|beige/.test(w) ? `pale ${w}` : w;
}
/** A colour whose name is a thing gets its plain colour beside it: "honeycomb breeches" was drawn as honeycomb (E-0622). */
function plainColours(text: string, colors: [string, string][]): string {
  for (const [name, hex] of colors) {
    const hue = HUE.test(name) ? '' : plainHue(hex); if (!name || !hue) continue;
    const re = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s-]+/g, '[\\s-]+')}\\b(?!-?colou?r)(?![\\s-]+(?:(?:pale|dark|light|deep) )?${HUE.source})`, 'gi');
    text = text.replace(re, m => `${m} ${hue}`);
  }
  return text;
}
/** Call 1 of the game's redraw (D-1103 points 1599, 2034): E-0564's lean prompt (unit_table.py lean) block by block: the sheet, the painted
 *  scene (who, what they wear and have, the pose in one sentence, the place), the four faces, the style, and the background last (the faces'
 *  magenta, point 1997). It is built from the stored look, so a line the player typed, or an older look's, takes a label where it is no sentence. */
function fullSplashPrompt(sp: ArtSpec): string {
  const f = { ...DEFAULT_FACES, ...(sp.faces ?? {}) }, [He, his] = sp.gender === 'woman' ? ['She', 'her'] : ['He', 'his'];
  // the restraints close a thrall's clothes line (build.ts), for the sprites; here they have their own
  let worn = bare(sp.clothes), res = bare(sp._restraints);
  if (res && worn.endsWith(res)) worn = worn.slice(0, -res.length).replace(/[,;\s]+$/, ''); else res = '';
  if (sp._lean && !sp._own?.includes('clothes')) worn = plainColours(worn, sp.colors ?? []);
  const own = sp._own ?? [], colours = (!sp._lean || own.includes('colours')) && sp.colors?.some(c => !same(worn, c[0])) ? ` Colours${sp.thrall ? ' of the clothes' : ''}: ${end(colorText(sp.colors))}` : '';
  const pose = end(sp.poses.splash), set = fullSplashSetting(sp.vignette);
  const place = set === DEFAULT_VIGNETTE ? 'a plain place that fits who they are and what they are doing, at an hour and in weather that suit it' : set;
  return [
    `A square 1024 × 1024 PNG game asset sheet: an anime game splash${sp.furry ? ', kemono' : ''}. A thin vertical cyan (#00FFFF) line at 75% of the width splits it in two.`,
    [`Left: a full painted scene to every edge, with ${his} whole figure from head to feet.`, whoIsIt(sp), ...(sp.furry === 'scales' ? [scalesLine(sp)] : []),
      `${He} is a grown adult with a mature adult face and adult proportions.`,
      `${/^bare(?!foot)/i.test(worn) ? 'Outfit:' : `${He} wears`} ${end(worn)}${colours}${res ? ` Restraints: ${end(res)}` : ''}`, `${He} has ${end(sp.gear)}`,
      ...(own.includes('personality') ? [`Character: ${end(sp.personality)}`] : []),
      /^(?:dynamic action shot|he|she|they)\b/i.test(pose) ? cap(pose) : `Pose: ${pose}`,
      ...(sp.expression && !same(pose, sp.expression) ? [`Expression: ${end(sp.expression)}`] : []),
      /^(?:at|on|in|under|before|after|by|inside|beneath|beside|late|early|just|near|during|around|past)\b/i.test(place) ? cap(end(place)) : `Place: ${end(place)}`].join(' '),
    `In the right column: four isolated cutout portraits of the same ${sp.gender}, stacked top to bottom, each tightly framed in its square. Close-ups of the head and shoulders. ${PORTRAIT_ANGLE} A thin horizontal cyan line separates each square from the next. Top to bottom: 1 neutral: ${bare(f.neutral)}; 2 happy: ${bare(f.happy)}; 3 serious and angry: ${bare(f.serious)}; 4 shocked: ${bare(f.shocked)}.`,
    LIVE_SPLASH_STYLE,
    'Background: The painted scene fills the whole left panel right up to the top, bottom and left edges of the image and to the cyan line, with no margin or frame. In the right column, one flat solid magenta (#FF00FF) fills everything around each head and shoulders, with a clean dark outline round each portrait and no magenta light on the character.',
  ].join('\n');
}

/** Call 1: the splash on the left of one cyan line, four square faces stacked with gaps on its right (D-1213). The game draws
 *  fullSplashPrompt (point 1599); the bulk tools (v6/tools) the layouts below, marked OPAQUE_SPLASH (D-1273) or, prepared before it, the cut-out. */
export function splashPrompt(sp: ArtSpec, insetLayout = false, equipment?: string): string {
  if (!insetLayout && !equipment && !sp._offlineSplashDelivery) return fullSplashPrompt(sp);
  const f = { ...DEFAULT_FACES, ...(sp.faces ?? {}) };
  const full = sp._offlineSplashDelivery === OPAQUE_SPLASH;
  const margins = sp.posture
    ? 'clear space below and beside the pose and extra headroom to keep natural adult scale'
    : full ? 'painted space around the figure, including above the head and below the feet'
      : 'about a tenth of the image height empty above the head and below the feet and clear space at both sides';
  const setting = sp.vignette?.trim().replace(/[.;]+$/, '') || DEFAULT_VIGNETTE;
  const compact = /^(?:a )?small\b/i.test(setting);
  const framing = compact
    ? 'Keep the setting compact behind the figure and fade its outline to transparency.'
    : insetLayout ? 'Paint the setting across the interior behind the figure and taper it to full transparency before the clear margin.'
    : 'Fill nearly the entire splash part behind the whole figure, fading to transparency at a narrow outer rim.';
  return [
    equipment ? 'Use: a full-body anime game splash and four matching portraits.'
      : `Use: one character's art for a Japanese anime mobile gacha game${kemono(sp)}: a full-body splash on the left and four face portraits of the same character in a column on the right.`,
    ...(equipment ? [equipment] : []),
    `Subject: ${subjectFull(sp, Boolean(equipment))}. ${ADULT}`,
    ...(sp.furry === 'scales' ? [SCALES] : []),
    full
      ? 'Layout: one square 1024 × 1024 pixel canvas (1:1). A thin vertical cyan (#00FFFF) separator runs from top to bottom at 75% of the width. The painted left panel is 768 × 1024 pixels (3:4). The four faces occupy the right 256-pixel strip.'
      : insetLayout
      ? `Layout: one thin cyan (#00FFFF) vertical separator, three quarters of the way across, runs from top to bottom. Full-body splash at left, four faces at right. Leave a fully transparent margin about 3% of the splash width around all four sides of the splash area, including between the painting and the separator.`
      : 'Layout: the only cyan (#00FFFF) line in the image is ONE thin straight vertical separator line running from the top edge to the bottom edge, 256 pixels from the right edge, with the splash on its left (768 pixels wide) and the faces column on its right (256 pixels wide). No outline around the image and no box or frame around the splash or around any face. Nothing touches or crosses the separator line.',
    `Splash: at full-body distance with the camera near chest height, show the whole figure from hair, ears or horns to soles. Keep the face fully visible and turned toward the viewer. Fit the figure, held gear, any companion and effects inside the left panel, with ${margins}. Pose: ${sp.poses.splash.replace(/[.\s]+$/, '')}.`,
    `Faces: in the right column, four chest-up portraits of the same character stacked top to bottom, each portrait inside an unframed square area about ${insetLayout ? 'four fifths of the column' : '230 pixels'} wide, with clear empty gaps between them and no lines. In each, the whole head with its hair${sp.furry ? ', ears' : ''} and anything on it stays inside its square, with clear empty space above it; the portrait ends at the chest. ${PORTRAIT_ANGLE} The same face, hair, outfit and colors as the splash, in the same style. Top to bottom: 1 neutral: ${f.neutral}; 2 happy and confident: ${f.happy}; 3 serious and angry: ${f.serious}; 4 shocked and flustered, comically: ${f.shocked}.`,
    ragged(sp) ? 'In the splash the clothes are worn exactly as described, no further damage.' : 'In the splash the clothes are whole and undamaged.',
    cap(layers(sp)),
    NO_TEXT,
    STYLE,
    RENDER,
    // Keep the historical cut-out layout for unmarked, already prepared looks.
    full ? `Setting: ${fullSplashSetting(sp.vignette)}. Extend the setting across the full left panel behind the complete figure. The four portraits have no scenery.`
      : `Vignette: ${setting}. Paint this as a partial background behind the splash character. ${framing} Keep a softly irregular outline inside the left panel. The four faces have no scenery.`,
    full ? FULL_SPLASH_BACKGROUND : 'Background: fully transparent everywhere; the image holds only the separator line, the character, what they hold, their effects, the splash\'s vignette and the four portraits.',
  ].join('\n');
}

/** The hand on the weapon in the blow (E-0646 GRIP). */
export const GRIP: Record<string, string> = { 'right hand': 'the weapon is in the near hand', 'left hand': 'the weapon is in the far hand', 'both hands': 'both hands on the weapon, the near hand lower on the grip', 'one weapon in each hand': 'one weapon in each hand' };
/** The game's sheet, word for word v6's (E-0646 table.py text; D-1103 point 2455): fourteen pictures on layout 2. */
function liveSheetPrompt(sp: ArtSpec): string {
  const x = sp.sprites?.art; if (!x?.who) throw new Error('this look has no sprite lines yet');
  const D = (s: string | undefined) => cap(end(s)), woman = sp.gender === 'woman', his = woman ? 'her' : 'his', torn = bare(x.torn), other = bare(x.other).replace(/^(?:an?|the) /i, ''), carry = D(x.carry);
  const fur = woman ? '' : sp.furry === 'scales' ? 'scales' : sp.furry ? 'fur' : '', under = fur ? ` His whole body is covered in ${fur}: where the clothes are torn, the same ${fur} as on his arms ${fur === 'fur' ? 'shows' : 'show'}.` : '';
  const [a, b] = ({ left: ['Left arm forward. ', 'Left arm back. '], right: ['Right arm back. ', 'Right arm forward. '], both: ['Left arm forward. ', 'Right arm forward. '] } as Record<string, string[]>)[x.swing ?? ''] ?? ['', ''];
  return `Draw a 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): fourteen full-body pictures of one adult. Input 1 is the layout: keep its thin cyan lines and cells exactly, and put the character, at the same height, in place of the placeholder figures. Input 2 is the splash of the character: take the face, hair, build, colours, clothes and gear from it and leave its scenery out.
${sprite.style.proportions} ${sprite.style.rendering}
The character: adult ${bare(x.who)}.
Top row, pictures 1 to 5, one in each cell.
1. Idle. ${D(x.idle)}
2. Sad. ${D(x.sad)}
3. At leisure. ${D(x.leisure)}
4. Resting. ${D(x.rest)}
5. ${torn ? `Struck by a blow and shocked, clothes torn. ${D(x.surprised)} Torn, plain to see: ${torn}.${under}` : `Struck by a blow and shocked. ${D(x.surprised)}`}
Middle row, pictures 6 to 10, one in each cell.
6. Angry. ${D(x.angry)}
7. Talking. ${D(x.talk)}
8. Celebrating. ${D(x.celebrate)}
9. At work, the movement starts. ${D(x.a)}
10. At work, the same movement finished. ${D(x.b)}
In both work pictures the thing they work on, and anybody else, is small enough to be seen whole, with free magenta to its left and right.
Bottom row, pictures 11 to 14, one in each cell.
11. Walking to the right, RIGHT LEG FORWARD. Body turned a little toward us, we see some of ${his} chest. ${a}${carry}
12. Walking to the right, LEFT LEG FORWARD. Body turned a little away from us, we see some of ${his} back. ${b}${carry}
13. The wind-up. ${D(x.windup)}
14. The attack, the same blow landing, reaching to the right through its wide cell. ${D(x.attack)} In the wind-up and in the attack alike: ${GRIP[x.grip ?? ''] ?? GRIP['right hand']}.
In every picture the face, the size, the clothes and the weapon stay the same, the clothes as open or as closed as in the splash${torn ? '; only the shocked picture has them torn' : ''}. The character is turned to the right in three-quarter view; the two walking pictures turn as written there.${other ? ` The ${other} is there in both work pictures, 9 and 10, as a flat dark silhouette without a face, a grown adult ${sp.gender}.` : ''}
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure, and every thing and person with it, is drawn whole and small enough to stand inside its own cell with free magenta on all sides.
Effects: none, no lines, marks, letters or sparkles; the game adds them later.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
`;
}

/** Call 2: the game's sheet is v6's. The offline v5 tools pass an explicit layout to retain their v76 template instructions. */
export function sheetPrompt(sp: ArtSpec, insetLayout?: boolean, equipment?: string): string {
  if (insetLayout === undefined && !equipment) return liveSheetPrompt(sp);
  const p = sp.poses, r = p.rest, w = p.work;
  // the subject names no height (the template's stand-ins carry the scale)
  const subject = `Subject: ${subjectShort(sp, Boolean(equipment))}. ${equipment ? '' : 'The same character, identical design, drawn fourteen times. '}They are a grown adult in their mid-twenties or older, with a mature adult face.${manFace(sp)}${tailLine(sp)}`.replace(/,?\s*\d{3}\s*cm( tall)?/g, '');
  return [
    insetLayout
      ? `The first input shows the exact layout, scale and floor position for each pose. Replace each stand-in with the named pose. The burst marks reach only. The second input is the ${equipment ? '' : 'approved '}splash and faces: match the character's face, ${sp.furry === 'scales' ? 'scales,' : 'hair, fur or skin,'} ${equipment ? 'build and colors. Draw the written outfit, restraints and carried kit. Use the materials and props named in each pose.' : 'build, outfit, colors and gear. Use the scene props named in each pose.'}`
      : `The first input image is the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are. Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cell, how far the attack reaches (its burst shape only marks that reach): replace it with the character in that cell's pose, and leave no stand-in and no burst. The second input shows the splash (left of cyan) and four faces (right): take only the character from it, none of its scenery. Match the character's face, ${sp.furry === 'scales' ? 'scales,' : 'hair, fur or skin,'} build, outfit, colors and worn or carried gear. Draw scene props only where the cell names them.`,
    equipment ? 'Use: fourteen full-body anime game sprites of one adult.'
      : `Use: one character's art sheet for a Japanese anime mobile gacha game${kemono(sp)}: fourteen animation sprites for a side-view auto-battler and a colony base.`,
    ...(equipment ? [equipment] : []),
    subject,
    insetLayout
      ? 'Layout: 1280 by 1008, three equal rows. Copy exactly the template’s thin cyan separators between neighboring cells. The canvas perimeter is plain magenta except at separator ends. Five cells in each of the first two rows, three narrow cells and one double-width attack cell below.'
      : 'Layout: the image (1280 by 1008 pixels) is divided into cells by thin cyan (#00FFFF) separator lines between neighbouring cells, each running from edge to edge or to the line it meets; no outline around the image or any cell. Three rows of equal height. Top row: five narrow cells. Middle row: five narrow cells. Bottom row: three narrow cells, then one wide cell as wide as two narrow ones.',
    `Top row, left to right: 1 idle A, ${IDLE_A}, ${p.idle}; 2 idle B. ${sprite.idleB} 3 leisure, ${p.leisure}; 4 rest A: ${r.pose}, ${r.a}; 5 rest B: the same pose, ${r.b}.`,
    `Middle row, left to right: 6 serious, ${p.serious}; 7 hurt by a blow from the right, ${p.hurt}, the same face as every other cell (the same age, head shape, ears, skin or fur colour, hair, facial hair, glasses and markings), clothes torn and scuffed in this pose only (${hurtTears(sp)}); 8 victory, ${p.victory}; 9 work A, the work is ${aiSkill(w.trade).toLowerCase()}: ${w.pose}, ${w.a ?? 'the start of the motion'}; 10 work B, the same work with the same tool, object and carried items, at the other end of its motion (the arms, hands and tool clearly moved from work A, not just the face): ${w.b ?? 'the end of the motion'}. ${PROPS}`,
    // D-1103 point 1371 (the designer: "also should add a pose for walking too (special instruction for walking)"): the player's own walk, its two frames
    p.walk ? `Bottom row, left to right: 11 walk A, moving to the right: ${p.walk}, the first of its two walking frames; 12 walk B, the same movement to the right, its second frame, the limbs clearly moved from walk A; 13 attack wind-up, ${p.windup ?? WINDUP}; 14 (wide) attack to the right, ${p.attack}.`
      : `Bottom row, left to right: 11 walk A, the weapon carried as in idle, ${STEP}; 12 walk B, the weapon carried the same way, ${PASSING}; 13 attack wind-up, ${p.windup ?? WINDUP}; 14 (wide) attack to the right, ${p.attack}.`,
    `The rest, work and walk pairs, and the wind-up with the attack, are animation frames: the same character at the same size, the body in the same spot inside its cell (in the wide cell, at its left), only the pose changing. ${p.walk ? 'The walk alternates its two frames, so they have clearly different outlines of the legs and arms.' : 'The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines.'} In the wide cell the attacker stands in the left half and strikes to the right. The wind-up and the attack are shown by the pose and the weapon alone, well inside the cell.`,
    insetLayout
      ? 'Size and placement: Use one head and body scale throughout, matching the stand-ins. Sitting and crouching keep the same proportions. Place every supporting foot, seat or grounded prop at the stand-in’s sole height, with plain magenta beneath. Keep clear magenta around the entire silhouette, including hair, tails and gear. Tuck backswings in and angle long gear inward while preserving the named pose.'
      : 'Size: in every cell draw the character at the stand-in\'s scale, one consistent size throughout (a sitting or crouching pose keeps that scale and is lower). The feet, the seat when sitting, and anything set on the ground rest on the cell\'s bottom edge; everything else stays inside its cell, clear of every line and every image edge. In the bottom row the cell\'s bottom edge is the image\'s bottom edge: the feet stand on it and no line is drawn there. A long weapon stays inside its cell, its top well below the top of the cell.',
    equipment
      ? `Every cell wears the written outfit and restraints. ${ragged(sp) ? 'Keep the same worn edges, with new tears only in Hurt.' : `Outside Hurt, ${WHOLE}.`}`
      : ragged(sp)
      ? 'Every cell wears the splash outfit, nothing taken off, added or changed; outside the hurt cell it looks exactly as in the splash, the same worn edges and no new tears.'
      : `Every cell wears the splash outfit, nothing taken off, added or changed; outside the hurt cell ${WHOLE}.`,
    `Outside the hurt cell, ${layers(sp)}`,
    NO_TEXT,
    MINI,
    'Sharpness: crisp, hard-edged detail at full resolution, from eyes to gear edges.', // pt 919
    INK_SHEET,
    NO_FX,
    MAGENTA, // AGENTS.md: a keyed background line goes last
  ].join('\n').replace(/\bboxes\b/g, 'cells').replace(/\bbox\b/g, 'cell'); // one word for the parts, the spec's own words too (as v76 drew)
}
