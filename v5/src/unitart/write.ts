// D-1209 (docs/design/unit-redraw.md section 4 step 2): the one look-writing call, a port of E-0429's write.py render: the merc's game
// facts, its dealt body, height and trade, the numbered suggestions and the answer's shape. The sprites are written on their own (server/unitart/sprites.ts). The
// constants are write.py's, word for word; the Traits line is the merc's own traits (D-1212: Body type, Tall and Short among them).
// The look, the splash and the faces follow the final unit table's rules (D-1103 point 2034; docs/design/unit-art.md sections 3 to 7).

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
export const MOODS = ['neutral', 'happy', 'serious', 'shocked'] as const;

/** What a table row's body line says of the skin, fur or scales (its build is the dealt body type's). */
const skinOf = (body: string): string => { const x = body.split(/[,;]\s*/).filter(c => /\b(skin|furred|fur|scales?|scaled|tail|freckles?)\b/i.test(c)); return x.length ? ` | on the body: ${x.join(', ')}` : ''; };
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
    `Work trade: ${aiSkill(m.job)}${BATTLE_JOB[m.job] ? ` (${BATTLE_JOB[m.job]})` : ''}.` // D-1103 point 1518
      + (!BATTLE_JOB[m.job] && workPlaces(m.job, !!m.thrall).length ? ` ${capitalize(he)} works at ${places(workPlaces(m.job, !!m.thrall))}.` : ''),
  ];
  const bodyWeapon = style === 'Natural weapons' || style === 'Unarmed';
  const noun = companion ? 'the companion' : bodyWeapon ? `${his} ${weapon}` : weapon ? `the ${weapon}` : `${his} tool`;
  return { he, his, ...(weapon ? { weapon } : {}), noun, bodyWeapon, companion, facts, dealt };
}

/** D-0863, D-0913: the restraints of each weight (a thrall's deal draws the weight by its temperament). */
const RESTRAINTS: Record<string, (man: boolean) => string> = {
  none: () => 'none',
  light: () => 'light: one small piece, a cord round a wrist, a thin collar or a pair of cuffs, no chain',
  middle: () => 'middle: a collar and two manacles, of rough iron or hide',
  heavy: man => `heavy: an iron collar with a broken chain hanging from it, heavy iron manacles${man ? ', and an iron-chain or rawhide harness crossing the chest' : ''}`,
};
/**
 * D-1103 points 1055, 1081 (the designer: "you cant regenerate thrall images/poses/etc? they should be the same. thralls only not
 * captive"): a thrall's redraw keeps D-0861's look: prisoner rags shaped by background and trade, a job piece, a keepsake, undyed tones
 * (THRALL_COLOURS), restraints by the dealt weight (D-0863). D-1254 covers splash staging.
 */
function thrallLines(m: ArtInput, d: Deal): { look: string[]; bound: boolean } {
  const man = m.gender === 'man', his = man ? 'his' : 'her', t = thrallTemperament(m), w = d.restraint ?? 'light';
  const trade = BATTLE_KIT[m.job] ?? aiSkill(m.job).toLowerCase(); // point 1518: a combat thrall's kit is its arena, range, tower or shrine job's
  const temper = `A thrall: a captive kept to work, drawn like a RimWorld or Kenshi prisoner worker. Temperament: ${t || 'their own'}${DISPOSITION_GLOSS[t] ? ` (${DISPOSITION_GLOSS[t]})` : ''}. The splash need not prove it.`; // point 2003
  return {
    look: [
      temper,
      d.worn === 'worn-out' ? `Clothes: ${his} own clothes from before, worn out: rugged, patched, scuffed, the old colours faded and dirtied.`
        : `Clothes: prisoner rags of undyed or dull cloth, sexy where it suits, touched by the ${trade} work or the old life.`,
      ...(w === 'none' ? ['Restraints: none.'] : [`Restraints: ${RESTRAINTS[w]!(man)}. Rough dark iron, rope, rawhide or wood; each cuff on its own.`]),
    ],
    bound: w !== 'none',
  };
}

/** D-1103 point 1518: a combat thrall's job, a gladiator's for every class (the designer: "for combat, its like gladiator"), and its work kit's word. */
const BATTLE_JOB: Record<string, string> = { // the designer: "for combat, its like gladiator" / "for combat thralls": each class fights for show
  Melee: "a gladiator's job: fighting for show on an arena's sand with its weapon", Ranged: "a gladiator's job: shooting for show in an arena or tournament ring",
  Magic: "a gladiator's job: duelling for show in an arena with spells", Spirit: "a gladiator's job: fighting for show in an arena with spirit power",
}
const BATTLE_KIT: Record<string, string> = { Melee: 'arena', Ranged: 'arena', Magic: 'arena', Spirit: 'arena' };

/** D-1103 point 2034 (unit-art.md sections 3 to 5): how the look's lines are written. */
function lookRules(m: ArtInput): string[] {
  const man = m.gender === 'man', He = man ? 'He' : 'She';
  return [
    `clothes: read after "${He} wears": the main garments in about 20 words, each named with one of your three colours, the plain colour beside it when its name is a thing ("honey yellow"). ${man ? 'Say a bare chest as "nothing over his bare chest but ...".' : 'Name every garment that covers her bust and hips.'} Armour is closed: name the pieces over chest, belly, arms and legs. Clothes that cover the body say so: closed to the neck, long sleeves, falling to the ankles.`,
    `face: ${m.fur === 'furry' ? 'fur and its pattern, muzzle and chest colour, hair or mane ("no head hair" when none), eyes, and one bold mark. Say nothing of the shape of the face'
      : m.fur === 'scales' ? 'scale colours and pattern, the snout, eyes, hair or a crest if any. A dragon has one matched pair of smooth dragon horns raked back to sharp points and a "smooth head with no ears"; a crocodile or a tyrannosaurus rex has neither horns, ears nor hair, and "firm scaly lips that cover his teeth"'
      : `a grown ${man ? 'man' : 'woman'}'s, skin, hair (its colour, length and cut), eyes, and one or two features that make it theirs`}.${m.race === 'dragonkin' && m.fur !== 'scales' ? ' Her skin is clear, without scales; name her pair of dragon horns.' : ''}${m.race === 'elf' ? ' Name the ears once: "pointed ears", or, where the hair falls over them, "pointed ear tips peeking out of the hair".' : ''}`,
    'details: one small thing, like an earring or a ring on a cord. A scar or a tattoo only when the traits or the lore name one.',
  ];
}
const KINDS = { movement: 'a big movement nobody could hold for a minute, in a fight or at the trade', attitude: 'a held pose full of character: a stance, a look, something shown or offered', quiet: 'at rest, or absorbed in something small' };
/** The kinds, those of the dealt inspirations first: named first in every call, "movement" took nine splashes in twelve (E-0622). */
const kindsOf = (d: Deal) => [...new Set([...(d.poses.splash ?? []).map(x => x.name), 'attitude', 'movement', 'quiet'])].filter((k): k is keyof typeof KINDS => k in KINDS);
/** How the splash is written (unit-art.md section 6: points 1953 to 1988 for a merc, 2003 to 2010 for a thrall) and the faces (section 7). */
function splashRules(m: ArtInput, d: Deal, p: Parts, bound: 'light' | 'chained' | false): string[] {
  const { he, his } = p, th = !!m.thrall, face = m.fur === 'furry' ? 'eyes, brows, ears, muzzle, tongue, tilt of the head' : 'eyes, brows, mouth, blush, tilt of the head';
  const inspire = d.poses.splash ?? [], sets = d.suggest.faces ?? [];
  return [
    ...(inspire.length ? [`Pictures of other ${th ? 'thralls' : 'mercenaries'}, to show the range. Yours is a new one, about this person:`, ...inspire.map(x => `  - ${x.line}.`)] : []),
    `- Start from the person: the twist, the temper, the build, what ${he} carries. The twist is the line you wrote in "look". Ask what this one would be doing that nobody else would.${m.main ? ` It suits ${his} main skill, ${aiSkill(m.main).toLowerCase()}.` : ''}`,
    ...(th ? [
      `- It is a slice of ${his} thrall life now, a moment only a thrall has: ${(d.life ?? []).join('; ')}. Take one that suits ${he === 'he' ? 'him' : 'her'}; the first ones suit most. The old life is over: it shows in the clothes, the skill and the manner, never in the scene.`,
      `- ${capitalize(he)} stays fully ${he === 'he' ? 'himself' : 'herself'}, with all ${his} swagger, pride, charm or humour, busy with ${his} own moment and never posing for the keeper.`,
      ...(bound === 'chained' ? ['- The restraints take part in the moment: they drag, swing or pull taut, and may be fixed to a wall ring, a post or a cart. Chained wrists work close together.']
        : bound ? [`- ${capitalize(his)} one light restraint shows; the moment and the place tell the rest.`] : []),
    ] : []),
    `- "kind": ${kindsOf(d).map(k => `"${k}" (${KINDS[k]})`).join(', ').replace(/, (?="[a-z]+" \([^"]*$)/, ' or ')}. All three make good pictures: take the one that suits this person best. A big movement at work shows the trade itself at its showiest instant: hands, tool and the thing being made in one action.`,
    `- "splash": one sentence, 12 to 22 words, starting "${capitalize(he)}": one instant, one action with ${his} own kit, then the expression and where ${he} looks. Plain words for the whole body; leave out feet, fingers and eyebrows. Nearly always ${he} faces us, and the line ends so: "${his} face and eyes on the viewer".`,
    `- "vignette": where it happens, 6 to 14 words: the hour, the weather if outdoors, and a plain place in common words, never a building by name, starting with At, In, On or Under.${th ? ' It holds one sign of thrall life, like other thralls, a guard, straw, a wall ring or a barred window.' : ''}${d.sky ? ` Here it is ${d.sky.hour} (outdoors: ${d.sky.weather})${m.lore ? ", unless the player's instructions say otherwise" : ''}.` : ''}`,
    `- "faces": four expressions, 2 to 5 words each, in this person's own way: start from the twist and use the whole face (${face}).${sets.length ? ` Other people's, for the size: ${sets.map(x => x.join(' / ')).join('; or ')}.` : ''}`,
  ];
}

/** What a writer call sends; `schema`: the answer's shape for the Claude writers, whose CLI returns every field as quoted text without one. */
export interface WriteCall { system: string; user: string; schema?: Record<string, unknown> }
/** A beast man's own animal, a dragonkin's own tail (unit-art.md section 3, pts 2060 to 2371). */
const kinFields = (m: ArtInput): Record<string, string> => ({
  ...(m.fur === 'furry' ? { animal: `the ${m.race === 'wolfkin' ? 'animal or breed, e.g. grey wolf, husky, fox' : 'cat, e.g. tiger, lion, black panther'}, that of the appearance you adapted, 1-3 words` } : m.fur === 'scales' ? { animal: 'dragon, or crocodile or tyrannosaurus rex when the appearance you adapted is one' } : {}),
  ...(m.race === 'dragonkin' ? { tail: m.fur === 'scales' ? 'the tail alone, read after "with clawed hands and", e.g. a long smooth smoky-black tail, 5-12 words' : 'her tail alone, a dragon\'s, heavy at the base and covered in scales, e.g. a thick plum dragon tail covered in smooth scales, 6-14 words' } : {}),
});
const TEXT = { type: 'string' }, PICK = { anyOf: [{ type: 'integer' }, { type: 'string' }] };
const fields = (o: Record<string, unknown>) => ({ type: 'object', properties: o, required: Object.keys(o) });
const soundFields = { attackSound: TEXT, hitSound: TEXT }, texts = (...ks: string[]) => Object.fromEntries(ks.map(k => [k, TEXT]));

/** The writer's user message (SYSTEM is the system message). */
export function renderWrite(m: ArtInput, d: Deal): WriteCall {
  const g = m.gender, s = d.suggest, p = parts(m), { he, his, weapon, bodyWeapon, companion } = p;
  const dealt = [...p.dealt];
  if (PEOPLE[m.race]) dealt.push(`People: the "face" field opens with one of ${PEOPLE[m.race]}, followed by a colon, and names the skin colour.`);
  const th = m.thrall ? thrallLines(m, d) : null, kin = kinFields(m); // D-1103 points 1055, 1081 (D-0861's look)
  if (th) p.facts = p.facts.map(f => f.replace(/^Lore: /, 'The old life, now over: ')); // point 2010
  if (th) dealt.push(...th.look);
  const sug = [
    ...(th ? [] : ['look (a character concept the art plays up: a short family label, a colon, one line about them):', ...s.look.map((x, i) => `  ${i + 1}. ${x.family}: ${x.twist}`)]), // a thrall's is its own
    `clothes (${!th ? 'the outfit, top to boots' : d.worn === 'worn-out' ? 'worn-out clothes' : 'rags'}):`, ...s.clothes.map((x, i) => `  ${i + 1}. ${x.line}`),
    ...(th?.bound && s.restraints?.length ? ['restraints:', ...s.restraints.map((x, i) => `  ${i + 1}. ${x}`)] : []),
    th ? `colours (choose three, main colour first${d.worn === 'worn-out' ? ', each faded; add your own "name #hex" where it fits better' : ''}):`
      : 'colours (choose three, main colour first; add your own "name #hex" where it fits better):', '  ' + s.colours.map((c, i) => `${i + 1}. ${c.name} ${c.hex}`).join('; '),
  ];
  const gw = companion
    ? `the full line of what ${he} carries and ${his} companion, the creature "${weapon}" names, at ${his} side: pick a suggestion when its companion fits, else write your own with this companion`
    : weapon
    ? `the full line of what ${he} carries, built around ${his} game weapon "${weapon}": pick a suggestion when it fits that weapon, else write your own around it`
    : th ? `the ${aiSkill(m.workSkills[0]!).toLowerCase()} work tool ${he} carries: of these, or your own` // D-1103 point 1081
      : `the ${aiSkill(m.workSkills[0]!).toLowerCase()} tool ${he} carries, since ${he} has no weapon`;
  sug.push(`gear (${gw}):`, ...s.gear.map((x, i) => `  ${i + 1}. ${x.line}`));
  // D-1103 point 1008: the art table's written looks for this race and fur, for the "body" and "face" fields
  const keep = m.fur === 'furry' ? 'fur colours and markings' : m.fur === 'scales' ? 'scale colours' : 'skin colour';
  if (s.appearance?.length) sug.push(`appearance (adapt one for "face" and "skin": its ${keep}, hair, eyes and face shape${th ? ', without its jewellery and makeup' : ''}):`,
    ...s.appearance.map((x, i) => `  ${i + 1}. ${x.face}${skinOf(x.body)}`));
  const carried = !weapon ? `["<the noun of ${his} tool, e.g. pickaxe>"]` : companion ? '["<the noun of the companion creature, named in every pose, e.g. wolf>"]' : bodyWeapon ? '[]' : '["<the noun of the weapon carried in every pose, e.g. staff>"]';
  const shape = ['{',
    th ? ' "look": "<your own: their archetype, a colon, one line about them as a thrall, 8-15 words>",' : ' "look": <number> or "<your own: a family label, a colon, one line about them, 8-15 words>",',
    ' "colours": [<first>, <second>, <third>]   (each a number or your own "name #hex"),',
    ` "clothes": "<one suggestion said shorter, or your own ${!th ? 'outfit' : d.worn === 'worn-out' ? 'worn-out clothes' : 'rags'}, recoloured in those three by their names, 18-25 words>",`,
    ' "cover": "armour" (closed armour over the chest and belly), "clothes" (closed, loose clothes) or "shown" (bare, open or fitted close),',
    ...(th?.bound ? [' "restraints": "<one suggestion said shorter, or your own of that weight: every piece and where it sits, under 20 words>",'] : []),
    ` "gear": "<one suggestion said shorter, or your own, read after ${capitalize(he)} has, under 10 words>",`,
    ` "carried": ${carried},`,
    ...SOUND_SHAPE,
    th ? ' "name": "<the art label: race, the word thrall and what they work at, in three or four words, e.g. Elf thrall herb-gatherer; not the thrall\'s own name>",'
      : ' "name": "<the art label: race and fighting role in three or four words, e.g. Southerner brass stargazer; not the merc\'s own name>",',
    ...Object.entries(kin).map(([k, v]) => ` "${k}": "<${v}>",`),
    ` "face": "<${PEOPLE[m.race] ? 'the people, a colon, then ' : ''}as above, 12-25 words>",`,
    ` "skin": "<the ${m.fur === 'furry' ? 'fur colours on the chest, belly and tail' : m.fur === 'scales' ? 'scale colours on the chest, belly and tail' : 'skin colour on the body'}, 2-8 words>",`,
    ' "details": "<3-8 words>",',
    ` "kind": ${kindsOf(d).map(k => `"${k}"`).join(' or ')},`,
    ' "splash": "<one sentence, 12-22 words>",',
    ' "expression": "<the expression in the splash line, in the same words, 2-6 words>",',
    ' "vignette": "<the hour, the weather if outdoors, a plain place, 6-14 words>",', // D-1103 point 1401
    ' "faces": {' + MOODS.map(k => `"${k}": "<2-5 words>"`).join(', ') + '}', '}'].join('\n');
  const user = [
    `Design the art of this ${th ? 'thrall' : 'mercenary'}. The game already decided who they are. You decide how they look and what their splash shows, by their traits, archetypes, lore and fighting.`,
    th ? 'For colours: pick a suggestion by its number, or write your own text when your own fits this thrall better; the look is your own text. For clothes and gear: say one suggestion in fewer words, or write your own.'
      : 'For look and colours: pick a suggestion by its number, or write your own text when your own fits this merc better. For clothes and gear: say one suggestion in fewer words, or write your own.',
    '', th ? 'THE THRALL' : 'THE MERC', ...p.facts,
    '', 'DEALT BY THE GAME (use as given)', ...dealt,
    '', 'SUGGESTIONS', ...sug,
    '', 'HOW TO WRITE THE LOOK', ...lookRules(m).map(r => `- ${r}`),
    '', 'THE SPLASH AND FACES (one big painted picture of them and four portraits, drawn from your words alone)', ...splashRules(m, d, p, !th?.bound ? false : d.restraint === 'middle' || d.restraint === 'heavy' ? 'chained' : 'light'),
    '', th ? 'ANSWER with JSON in this shape. Replace each <...> with your answer. A pick is a bare number without quotes; your own text goes in quotes. Example values: "colours": [3, 7, "faded blue #5a6e8a"].'
      : 'ANSWER with JSON in this shape. Replace each <...> with your answer. A pick is a bare number without quotes; your own text goes in quotes. Example values: "look": 3; "look": "brawler: one line about them"; "colours": [3, 7, "sea teal #2a8f88"].', shape,
  ].join('\n');
  const schema = fields({ look: th ? TEXT : PICK, colours: { type: 'array', items: PICK, minItems: 3, maxItems: 3 }, ...texts('clothes'), cover: { type: 'string', enum: ['armour', 'clothes', 'shown'] }, ...texts(...(th?.bound ? ['restraints'] : [])), gear: TEXT, carried: { type: 'array', items: TEXT }, ...soundFields,
    ...texts('name', ...Object.keys(kin), 'face', 'skin', 'details'), kind: { type: 'string', enum: ['movement', 'attitude', 'quiet'] }, ...texts('splash', 'expression', 'vignette'), faces: fields(texts(...MOODS)) });
  return { system: SYSTEM, user, schema };
}
