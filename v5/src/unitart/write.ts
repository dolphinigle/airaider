// D-1209 (docs/design/unit-redraw.md section 4 step 2): the one look-writing call, a port of E-0429's write.py render: the merc's game
// facts, its dealt body, height and trade, the numbered suggestions and pose ideas, the pose rules and the answer's shape. The
// constants are write.py's, word for word; the Traits line is the merc's own traits (D-1212: Body type, Tall and Short among them).

import { SOUND_SHAPE } from './sound';
import { thrallTemperament, type Deal } from './deal';
import { DISPOSITION_GLOSS } from '../engine/roster/archetypes';
import type { ArtInput } from './input';
import { aiSkill } from '../ai/prompts/common';
import { BUILDINGS } from '../engine/data';

/** The designer 2026-12-20 (a hotfix): the buildings a trade works in (ledger.json's jobs on that skill; a teaching Trainer and the Patient
 *  left out; a job for mercs only or thralls only kept for those alone), so the work pose is set in one of them, with its props. */
export function workPlaces(trade: string, thrall: boolean): string[] {
  const out: string[] = [];
  for (const b of Object.values(BUILDINGS)) for (const j of b.jobs) {
    const [skill, ...notes] = j.skill.split(';').map(x => x.trim()), note = notes.join(' ');
    if (skill !== trade || /teaches/.test(note) || (thrall ? /mercs only/.test(note) : /thralls only/.test(note))) continue;
    if (!out.includes(b.name)) out.push(b.name);
  }
  const first = (n: string) => (['Gatherers', 'Workshops'].includes(BUILDINGS[n]!.category) ? 0 : 1); // the production building first (the Smithy, then the Armory)
  return out.sort((a, b) => first(a) - first(b));
}
const places = (ns: string[]): string => ns.map(n => `the ${n}`).join(' or ');

/** P3's call: gpt-6-luna, reasoning medium, JSON mode (single-shot: an invalid answer ends the run). */
export const WRITE_CALL = { model: 'gpt-6-luna', reasoning_effort: 'medium', response_format: { type: 'json_object' } } as const;

export const SYSTEM = 'You design how a character in a fantasy mercenary game looks and poses in its art. You answer with JSON only.';
const PEOPLE: Record<string, string> = {
  northerner: '"a Nordic face" or "a Slavic face"', westerner: '"a European face" or "a Roman face"', easterner: '"a Japanese face", "a Chinese face" or "a Korean face"',
  southerner: '"a Persian face", "an Indian face", "a Bedouin desert face", "a Polynesian islander face" or "a Mediterranean face"',
};
const RACE_WORD: Record<string, string> = { catfolk: 'catfolk', northerner: 'Northerner human', westerner: 'Westerner human', easterner: 'Easterner human', southerner: 'Southerner human' };
/** D-0837: the table art's fixed bulge phrase. A player's generated look never adds it (D-1103 point 1093); the server reads it only to tell a kept table look's bulge. */
export const BULGE = 'whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape';
const BODY_GLOSS: Record<string, string> = {
  hunk: 'hunk (tall, broad shoulders, sculpted muscles)', bara: 'bara (huge thick muscles, a massive chest, sculpted abs)', musclegut: 'musclegut (big muscles with a big round belly)',
  bear: 'bear (big and heavy, a broad soft-muscled chest and belly)', chubby: 'chubby (soft and round: a big soft belly, full cheeks, little visible muscle)', lean: 'lean (slim, wiry muscle)', mature: 'mature (an older, solid build)',
  slender: 'slender (slim and graceful)', curvy: 'curvy (an hourglass figure)', voluptuous: 'voluptuous (a full bust and wide hips)',
  athletic: 'athletic (toned, sporty muscle)', thick: 'thick (heavy-set, a soft round belly, wide hips and thighs)',
};
const art = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
/** Python's str.capitalize: the first letter up, the rest down. */
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
export const SLOTS = ['splash', 'idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'rest', 'work'] as const;
export const MOODS = ['neutral', 'happy', 'serious', 'shocked'] as const;
const BOX: Record<string, string> = {
  splash: 'the big full-body splash art, face turned to the viewer', idle: 'battle stance, facing right', windup: 'the moment before the attack',
  attack: 'the signature attack to the right, in a box twice as wide', hurt: 'hit by a blow from the right', victory: 'the win pose',
  serious: 'a hard, held pose', leisure: 'their own off-duty moment, held', rest: 'an off-duty rest, two frames A and B',
  work: 'their trade, two frames A and B at the two ends of one motion',
};

function furLine(m: ArtInput): string | null {
  const kin = m.race === 'wolfkin' ? 'wolf' : 'cat';
  if (m.fur === 'furry') return `a furry anthro ${kin}: fur all over the body, a ${kin} muzzle, a tail`;
  if (m.fur === 'ears') return `human-skinned, with ${kin} ears and a tail`;
  if (m.fur === 'scales') return 'a scaled anthro dragon: scales all over, a dragon snout, horns and a thick tail';
  if (m.race === 'wolfkin' || m.race === 'catfolk') return `human-skinned, with ${kin} ears and a tail`;
  if (m.race === 'dragonkin') return 'human-skinned, with horns, a few scales and a dragon tail';
  return null;
}

interface Parts { he: string; his: string; weapon?: string; noun: string; bodyWeapon: boolean; companion: boolean; facts: string[]; dealt: string[] }
function parts(m: ArtInput): Parts {
  const g = m.gender, [he, his, him] = g === 'man' ? ['he', 'his', 'him'] : ['she', 'her', 'her'];
  const weapon = m.battle.length ? m.weapon : undefined, style = m.styles[0] ?? '';
  // D-1103 point 939: an Animal companion's skin is the creature that fights beside them, never a weapon in the hands
  const companion = !!weapon && style === 'Animal companion';
  const fight = m.thrall && !weapon ? `${his} ${aiSkill(m.workSkills[0]!).toLowerCase()} tool (a thrall carries no other weapon)` // D-1103 point 1055; point 1518: a combat thrall its weapon
    : !weapon ? `no combat skill: ${he} fights with ${his} ${aiSkill(m.workSkills[0]!)} skill and its tool`
    : companion ? `${m.battle.join(', ')}; style Animal companion; game companion "${weapon}": the animal or spirit creature this names, fighting beside ${him}`
      : `${m.battle.join(', ')}; style ${style}; game weapon "${weapon}"`;
  const facts = [
    `Name: ${m.name}. ${capitalize(art(RACE_WORD[m.race] ?? m.race))} ${g}, once ${art(m.background.toLowerCase())}.`,
    `Traits: ${m.traits.join(', ')}.`,
    `Archetypes: ${m.archetypes.join(', ')} (persona "${m.persona}").`,
    `Lore: ${m.bio}`,
    ...(m.lore ? [`The player's image generation instructions (follow them; sexy and suggestive is welcome, and whatever they ask, genitals stay covered and no one is shown in a sex act): ${m.lore}`] : []), // D-1103 point 1039: was appended to the lore
    `Fights with: ${fight}.` + (companion ? ` The companion is drawn as a creature at ${his} side in every pose, never as a weapon in ${his} hands.`
      : weapon ? ' Where the lore names another weapon, the game weapon is the one drawn.' : ''),
    `Work skills: ${m.workSkills.map(aiSkill).join(', ')}.`,
    // D-1103 point 1019 (the designer's hotfix, 2026-12-21): the main skill is the one the art shows
    ...(m.main ? [`Main skill: ${aiSkill(m.main)}. The art centres on it: the look, the gear and the splash show it first.`] : []),
  ];
  const fl = furLine(m);
  const dealt = [
    `Body type for the art: ${BODY_GLOSS[m.body] ?? m.body}. Height: ${m.heightCm} cm.` + (fl ? ` Species look: ${fl}.` : ''),
    (BATTLE_JOB[m.job] ? `Work trade: ${aiSkill(m.job)} (the work pose is ${BATTLE_JOB[m.job]}).` : `Work trade: ${aiSkill(m.job)} (the work pose is this trade's job).`) // D-1103 point 1518
      + (!BATTLE_JOB[m.job] && workPlaces(m.job, !!m.thrall).length ? ` ${capitalize(he)} works at ${places(workPlaces(m.job, !!m.thrall))}.` : ''), // the designer 2026-12-20: the work pose is set in the building
  ];
  const bodyWeapon = style === 'Natural weapons' || style === 'Unarmed';
  const noun = companion ? 'the companion' : bodyWeapon ? `${his} ${weapon}` : weapon ? `the ${weapon}` : `${his} tool`;
  return { he, his, ...(weapon ? { weapon } : {}), noun, bodyWeapon, companion, facts, dealt };
}

/** The pose ideas of the given slots (and moods), numbered. */
function poseIdeas(d: Deal, slots: readonly string[]): string[] {
  const pz: string[] = [];
  for (const slot of slots) {
    const opts = d.poses[slot] ?? [];
    pz.push(`${slot} (${BOX[slot] ?? `portrait, ${slot.slice(5)} mood`}):`);
    // the hurt ideas end with both genders' tears ("; his top bursts open on the chest, her sleeves tear"): the rules give this merc's own
    pz.push(...opts.map((a, i) => `  ${i + 1}. ${a.name}: ${slot === 'hurt' ? a.line.split(';')[0] : a.line}`));
  }
  return pz;
}

/** The pose rules; `full` adds the splash and faces rules (the look write), else the sheet's poses only (the pose write). */
// D-1103 point 1807: the full look and pose-only writers share the compact sprite lines.
function poseRules(m: ArtInput, p: Parts, full: boolean): string[] {
  const { he, his, weapon, noun, bodyWeapon, companion } = p;
  const hurt = m.thrall ? thrallHurt(m) : m.gender === 'man'
    ? 'his top bursts open on the chest' + (m.fur === 'furry' ? ' (fur under it)' : m.fur === 'scales' ? ' (scales under it)' : '') + ' (if he is bare-chested, his straps and cords tear instead), tears on sleeves and trouser legs; the lower garment stays on and whole'
    : 'tears on her sleeves, outer layer (coat, cloak, sash) and stockings or trouser legs below the knee; her top and skirt stay whole';
  const place = companion
    ? `Name the companion and its place in every pose: at ${his} side, at the boots, on the shoulder or leaping out; it moves on its own and is never held in ${his} hands.`
    : bodyWeapon
    ? `Show ${noun} in every pose, bared, curled or flexed: they are part of ${his} body.`
    : `Name ${noun} and its place in every pose: in hand, at the hip, slung on the back, or leaning upright against the body.` + (weapon ? '' : ` ${capitalize(his)} tool is both ${his} weapon and ${his} work tool.`);
  const narrow = 'Every other box except the attack is narrow, taller than wide: long weapons stand upright close to the body, and hands and weapons stay at head height or lower.';
  const adult = full
    ? 'A grown adult, sexy and hot, still safe for work. The look and poses show off their body and their confidence. Props carry no readable writing. A tongue out in one pose at most.'
    : 'A grown adult, sexy and hot, still safe for work: every pose shows off their body and their confidence, like popular game character art. Props carry no readable writing. A tongue out in one pose at most.';
  return [
    `Each ${full ? 'sprite ' : ''}pose line shows one clear moment in 12 to 18 words. Show the stance, hands, expression and where ${noun} ${bodyWeapon ? 'are' : 'is'}.`,
    companion
      ? `The ideas say "the weapon" or "the focus" for anything ${he} carries: leave out any part of an idea that does not fit.`
      : `The ideas say "the weapon" or "the focus" for whatever is carried: write ${noun} there, and leave out any part of an idea that does not fit ${bodyWeapon ? 'them' : 'it'}.`,
    `${full ? 'The sprites face' : 'The figure faces'} right; blows come from the right. ${capitalize(he)} is alone in every box; a companion (an animal or spirit that moves on its own) appears only if the gear names one.`,
    narrow.replace('Every other box', full ? 'Every sprite box' : 'Every box'),
    place,
    `The same outfit in every pose. Only hurt changes it, and the hurt line says what tears: ${hurt}.`,
    // D-1254, D-1256 and points 1400–1401: action and setting are separate.
    ...(full ? [
      // D-1103 point 1781 (a hotfix; E-0564 unit_table.py lean): the splash is one big painted picture, so its lines are its own, short and plain
      `splash: one full-body moment that suits ${his} ${m.main ? `main skill (${aiSkill(m.main).toLowerCase()}), ` : 'trade, '}fighting style or story. In 12 to 22 words: "Dynamic action shot: ${he} <one big movement with what ${he} carries>." Show the motion of cloth or weather if it helps. A quiet moment can omit "Dynamic action shot:".${m.thrall ? ` ${capitalize(his)} restraints must allow the movement.` : ''}`,
      'vignette: give the hour, weather outdoors and a PLAIN place in common words, 6 to 14 words. Choose a specific place where the action belongs.',
    ] : []),
    'attack and windup are one pair: choose the attack first (the body on the left, the strike or shot reaching right, shown by the pose and the weapon alone: the game draws every spell and effect), then a windup in the same stance with the weapon or casting hand drawn back upright or across the body.',
    'rest: sit, kneel, lean or stand in a compact pose. In a skirt, sit in seiza or fold legs to one side.',
    // the designer 2026-12-20 (a hotfix): "the work pose is like he is working in the corresponding in-game building, with props"; no crate hauling, it shows no workplace (D-1103 point 1888)
    "work: caught in the middle of the trade's real job in one of the buildings on the Work trade line, with the tool and the building's work props, drawn full size: e.g. smithing strikes a red-hot bar on an anvil, or plunges a finished blade into a water trough; athletics shovels sand from a heap or splits a log on a chopping stump. Every prop belongs to that building, so the work shows where it is done. Name each prop in line, a and b. A prop stands on the ground in front of or beside the body, or is held, inside the narrow box.",
    'For rest and work, put the shared stance and gear in "line". In "a" and "b" give only the two visibly different ends of one motion, like cup at lips, then cup at knee.',
    'leisure: one held moment from what they probably like, going by their lore and traits, with the count of what they hold ("one cup").',
    ...(full ? ['faces: four distinct expressions in their own manner, 2 to 5 words each. Describe only the eyes, brows or mouth.'] : []),
    m.thrall ? adult.replace('their body and their confidence', 'their body, held in check, in their temperament') : adult, // D-1103 point 1081
  ];
}

const P = (k: string, extra = '', who = 'merc') => `  "${k}": {"from": <idea number> or "own", "line": "<your pose for this ${who}, adapted from the idea, 12-18 words>"${extra}}`;
const AB = ', "a": "<frame A, 3-10 words>", "b": "<frame B, 3-10 words>"';
const poseShape = (slots: readonly string[], who = 'merc'): string[] => [...slots.filter(k => k !== 'rest' && k !== 'work').map(k => (k === 'splash' ? P(k, '', who).replace('12-18 words', 'one sentence, 12-22 words') : P(k, '', who)) + ','), P('rest', AB, who) + ',', P('work', AB, who)];

/** D-0863, D-0913: the restraints of each weight (a thrall's deal draws the weight by its temperament). */
const RESTRAINTS: Record<string, (man: boolean) => string> = {
  none: () => 'none: the rags alone',
  light: () => 'light: a collar or a pair of cuffs, of rough iron or hide, no chain',
  middle: () => 'middle: a collar and two manacles, of rough iron or hide',
  heavy: man => `heavy: an iron collar with a broken chain hanging from it, heavy iron manacles${man ? ', and an iron-chain or rawhide harness crossing the chest' : ''}`,
};
/** D-1103 point 1081: a thrall's hurt keeps the merc rule's safe-for-work lines, on its rags. */
const thrallHurt = (m: ArtInput): string => m.gender === 'man'
  ? 'his rags rip further at the edges, and any top bursts open on the chest; the lower garment stays on and whole'
  : 'her rags rip further at the edges, away from the bust and hips, which stay covered';
/**
 * D-1103 points 1055, 1081 (the designer: "you cant regenerate thrall images/poses/etc? they should be the same. thralls only not
 * captive"): a thrall's redraw keeps D-0861's look: prisoner rags shaped by background and trade, a job piece, a keepsake, undyed tones
 * (THRALL_COLOURS), restraints by the dealt weight (D-0863), and the temperament in the poses. D-1254 covers splash staging. `look`: the
 * look write's lines; `poses`: the lines the pose write keeps (the look is drawn already).
 */
function thrallLines(m: ArtInput, d: Deal, worn?: string): { look: string[]; poses: string[]; bound: boolean } {
  // the pose write: the weight its drawn clothes show (a new deal's draw is not the look's)
  const man = m.gender === 'man', his = man ? 'his' : 'her', t = thrallTemperament(m), w = worn === undefined ? d.restraint ?? 'light' : /\b(collar|cuffs?|manacles?|chains?|rope|harness)\b/i.test(worn) ? 'light' : 'none';
  const trade = BATTLE_KIT[m.job] ?? aiSkill(m.job).toLowerCase(); // point 1518: a combat thrall's kit is its arena, range, tower or shrine job's
  const tops = man ? 'a sleeveless tunic, a torn shirt, a bare chest, bandages' : 'a sleeveless tunic, a torn shirt, bandages, sackcloth';
  const temper = `A thrall: a captive kept to work, drawn like a RimWorld or Kenshi prisoner worker. Temperament: ${t || 'their own'}${DISPOSITION_GLOSS[t] ? ` (${DISPOSITION_GLOSS[t]})` : ''}, shown in the poses and faces.`;
  const prop = w === 'none' ? [] : ['Only the rest pose may chain the collar or a cuff to a ring in the floor.'];
  return {
    look: [
      temper,
      `Clothes: worn prisoner rags, a little rugged, sexy where it suits, e.g. ${tops}; below, a loincloth, shorts or long pants; with one small piece of ${his} ${trade} work kit worn on the body and one small keepsake from ${his} old life.`,
      `Restraints, ${RESTRAINTS[w]!(man)}.` + (w === 'none' ? '' : ' Hide is tan or brown rawhide, stitched and tied with cord. Each cuff is on its own, so the hands work and fight freely. Name the restraints in the clothes: they are worn in the splash and in every box.'),
      ...prop,
    ],
    poses: [temper, ...prop], bound: w !== 'none',
  };
}

/** D-1103 point 1518: a combat thrall's job, a gladiator's for every class (the designer: "for combat, its like gladiator"), and its work kit's word. */
const BATTLE_JOB: Record<string, string> = { // the designer: "for combat, its like gladiator" / "for combat thralls": each class fights for show
  Melee: "a gladiator's job: fighting for show on an arena's sand with its weapon", Ranged: "a gladiator's job: shooting for show in an arena or tournament ring",
  Magic: "a gladiator's job: duelling for show in an arena with spells", Spirit: "a gladiator's job: fighting for show in an arena with spirit power",
}
const BATTLE_KIT: Record<string, string> = { Melee: 'arena', Ranged: 'arena', Magic: 'arena', Spirit: 'arena' };

/** The writer's user message (SYSTEM is the system message). */
export function renderWrite(m: ArtInput, d: Deal): { system: string; user: string } {
  const g = m.gender, s = d.suggest, p = parts(m), { he, his, weapon, bodyWeapon, companion } = p;
  const dealt = [...p.dealt];
  if (PEOPLE[m.race]) dealt.push(`People: the "face" field opens with one of ${PEOPLE[m.race]}, followed by a colon, and names the skin colour; the "body" field names the skin colour too.`);
  const th = m.thrall ? thrallLines(m, d) : null, who = th ? 'thrall' : 'merc'; // D-1103 points 1055, 1081 (D-0861's look)
  if (th) dealt.push(...th.look);
  const sug = [
    ...(th ? [] : ['look (a character concept the art plays up: a short family label, a colon, one line about them):', ...s.look.map((x, i) => `  ${i + 1}. ${x.family}: ${x.twist}`)]), // a thrall's is its own
    ...(th ? [] : ['clothes (the outfit, top to boots):', ...s.clothes.map((x, i) => `  ${i + 1}. ${x.line}`)]), // a thrall's clothes are its rags (thrallLines)
    th ? 'colours (choose three, main colour first; one may be the keepsake\'s old colour, as your own "name #hex"):'
      : 'colours (choose three, main colour first; add your own "name #hex" where it fits better):', '  ' + s.colours.map((c, i) => `${i + 1}. ${c.name} ${c.hex}`).join('; '),
  ];
  const gw = companion
    ? `the full line of what ${he} carries and ${his} companion, the creature "${weapon}" names, at ${his} side: pick a suggestion when its companion fits, else write your own with this companion`
    : weapon
    ? `the full line of what ${he} carries, built around ${his} game weapon "${weapon}": pick a suggestion when it fits that weapon, else write your own around it`
    : th ? `the ${aiSkill(m.workSkills[0]!).toLowerCase()} work tool ${he} carries: pick one that is a work tool, or write your own` // D-1103 point 1081
      : `the ${aiSkill(m.workSkills[0]!).toLowerCase()} tool ${he} carries, since ${he} has no weapon`;
  sug.push(`gear (${gw}):`, ...s.gear.map((x, i) => `  ${i + 1}. ${x.line}`));
  // D-1103 point 1008: the art table's written looks for this race and fur, for the "body" and "face" fields
  const keep = m.fur === 'furry' ? 'fur colours and markings' : m.fur === 'scales' ? 'scale colours' : 'skin colour';
  if (s.appearance?.length) sug.push(th ? `appearance (adapt one for "body" and "face": take its ${keep}, hair, eyes and face shape, without its clothes, jewellery and makeup; give the build the dealt body type):`
    : `appearance (adapt one for "body" and "face": keep its ${keep}, hair and eyes; give the build the dealt body type):`,
    ...s.appearance.map((x, i) => `  ${i + 1}. body: ${x.body} | face: ${x.face}`));
  const pz = poseIdeas(d, [...SLOTS, ...MOODS.map(x => `face-${x}`)]), idea = !!s.appearance?.length;
  const carried = !weapon ? `["<the noun of ${his} tool, e.g. pickaxe>"]` : companion ? '["<the noun of the companion creature, named in every pose, e.g. wolf>"]' : bodyWeapon ? '[]' : '["<the noun of the weapon carried in every pose, e.g. staff>"]';
  const shape = ['{',
    th ? ' "look": "<your own: their archetype, a colon, one line about them as a thrall, 8-15 words>",' : ' "look": <number> or "<your own: a family label, a colon, one line about them, 8-15 words>",',
    th ? ` "clothes": "<your own: ${th.bound ? 'the rags, the job piece, the keepsake and the restraints' : 'the rags, the job piece and the keepsake'}, 20-35 words, each piece with its colour>",` : ' "clothes": "<one suggestion said shorter, or your own outfit, top to boots: the main garments, each in one of the colours you choose, 18-25 words>",',
    ' "colours": [<first>, <second>, <third>]   (each a number or your own "name #hex"),',
    ' "gear": <number> or "<your own line, under 10 words>",',
    ` "carried": ${carried},`,
    ...SOUND_SHAPE,
    th ? ' "name": "<the art label: race, the word thrall and what they work at, in three or four words, e.g. Elf thrall herb-gatherer; not the thrall\'s own name>",'
      : ' "name": "<the art label: race and fighting role in three or four words, e.g. Southerner brass stargazer; not the merc\'s own name>",',
    ` "body": "<the build, 12-25 words, adult: the body type by name, then its muscles or softness in full${idea ? `; the dealt body type's build, with the ${m.fur === 'furry' ? 'fur and tail' : m.fur === 'scales' ? 'scales and tail' : 'skin'} colours of the appearance idea you adapt` : ''}>",`,
    ` "face": "<hair or fur, skin, eyes and the one or two features that make the face theirs, 12-25 words${idea ? ', from the same appearance idea' : ''}>",`,
    ' "details": "<one or two small marks or trinkets on the body, e.g. a scar, an earring; 3-8 words>",',
    ' "expression": "<the look on the face in the splash, 3-6 words>",',
    ' "posture": "" for a standing, leaping or lunging splash, or "kneeling", "crouching" or "sitting" for a low one,',
    ' "vignette": "<where they are in the splash: the hour, the weather if outdoors, a plain place, 6-14 words>",', // D-1103 point 1401
    ' "poses": {', ...poseShape(SLOTS, who), ' },',
    ' "faces": {', ...MOODS.map(k => `  "${k}": {"from": <idea number> or "own", "line": "<2-5 words>"}` + (k !== 'shocked' ? ',' : '')), ' }', '}'].join('\n');
  const user = [
    `Design the art of this ${th ? 'thrall' : 'mercenary'}. The game already decided who they are. You decide how they look and pose, by their traits, archetypes, lore and fighting.`,
    th ? 'For colours and gear: pick a suggestion by its number, or write your own text when your own fits this thrall better; the look and clothes are your own text. For each pose: build it on one of its ideas (say which number in "from") and adapt the words to this thrall, or write your own ("from": "own").'
      : 'For look, colours and gear: pick a suggestion by its number, or write your own text when your own fits this merc better. For clothes: say one suggestion in fewer words, or write your own. For each pose: build it on one of its ideas (say which number in "from") and adapt the words to this merc, or write your own ("from": "own").',
    '', th ? 'THE THRALL' : 'THE MERC', ...p.facts,
    '', 'DEALT BY THE GAME (use as given)', ...dealt,
    '', 'SUGGESTIONS', ...sug,
    '', 'POSE IDEAS', ...pz,
    '', 'HOW TO WRITE THE POSES', ...poseRules(m, p, true).map(r => `- ${r}`),
    '', th ? 'ANSWER with JSON in this shape. Replace each <...> with your answer. A pick is a bare number without quotes; your own text goes in quotes. Example values: "gear": 2; "colours": [3, 7, "faded blue #5a6e8a"]; "from": 2; "from": "own".'
      : 'ANSWER with JSON in this shape. Replace each <...> with your answer. A pick is a bare number without quotes; your own text goes in quotes. Example values: "look": 3; "look": "brawler: one line about them"; "colours": [3, 7, "sea teal #2a8f88"]; "from": 2; "from": "own".', shape,
  ].join('\n');
  return { system: SYSTEM, user };
}

/** The sprite sheet's slots (every pose but the splash): the pose write rewrites these only. */
export const SHEET_SLOTS = SLOTS.filter(k => k !== 'splash');
/**
 * D-1103 point 915: the pose write, for "Redraw poses and sprites": the same writer with the look already drawn (the merc's stored
 * look, clothes, gear and body as given), asked for the sheet's pose lines only (no splash, no faces). Same model and call.
 */
export function renderPoses(m: ArtInput, d: Deal, look: { look: string; clothes: string; gear: string; body: string }): { system: string; user: string } {
  const p = parts(m), th = m.thrall ? thrallLines(m, d, look.clothes) : null, who = th ? 'thrall' : 'merc'; // D-1103 point 1081
  const shape = ['{', ...SOUND_SHAPE, ' "poses": {', ...poseShape(SHEET_SLOTS, who), ' }', '}'].join('\n');
  const user = [
    `Pose the sprites of this ${th ? 'thrall' : 'mercenary'}. The game already decided who they are, and their look is already drawn. You decide how they pose, by their traits, archetypes, lore and fighting.`,
    `For each pose: build it on one of its ideas (say which number in "from") and adapt the words to this ${who}, or write your own ("from": "own").`,
    '', th ? 'THE THRALL' : 'THE MERC', ...p.facts,
    '', 'DEALT BY THE GAME (use as given)', ...p.dealt, ...(th?.poses ?? []),
    '', 'THE LOOK (already drawn: every pose wears it as given)', `Look: ${look.look}`, `Body: ${look.body}`, `Clothes: ${look.clothes}`, `Gear: ${look.gear}`,
    '', 'POSE IDEAS', ...poseIdeas(d, SHEET_SLOTS),
    '', 'HOW TO WRITE THE POSES', ...poseRules(m, p, false).map(r => `- ${r}`),
    '', 'ANSWER with JSON in this shape. Replace each <...> with your answer. Example values: "from": 2; "from": "own".', shape,
  ].join('\n');
  return { system: SYSTEM, user };
}
