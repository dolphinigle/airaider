import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { writePoses } from './poses.mjs';

// Each trade has four physical performance drills and one compact kit per drill.
// Ranged names the throwing weapon separately from its carrier.
const drills = {
  Melee: [
    ['Guard breaker', 'a short blunt arena sword', '', 'sets the weapon just off the forward hip with both heels firm', 'rolls one shoulder into a short flat cut, ending with the weapon at waist height', 'turns the wrist to catch the blade across the body after an arena pass'],
    ['Shield-line striker', 'a compact bronze training mace', '', 'carries the mace beside one shoulder with the elbows close and knees soft', 'drops the mace through a compact diagonal beat toward an unseen opponent', 'draws the mace close after a short shoulder turn on the sand'],
    ['Sandside riposte', 'a blunted hooked practice blade', '', 'holds the hook low past the forward wrist and settles weight behind it', 'turns off the rear heel and rolls the hook across the chest into a short return', 'salutes the arena rail with the hook low across one hip'],
    ['Close-guard duelist', 'a short dark-iron practice axe', '', 'folds the axe handle in close to one forearm beside the ribs', 'leans onto the forward heel and sends the axe head through a low returning sweep', 'sets the axe head near the thigh while shifting off a planted heel'],
  ],
  Ranged: [
    ['Sand-ring hatchet thrower', 'a short hide hatchet carrier', 'a blunt throwing hatchet', 'draws the throwing hatchet along the outside of the forearm while keeping its carrier fastened at the belt', 'rolls the shoulder and presents the hatchet edge-on toward an arena mark, the carrier still fastened at the belt', 'lines up a low hatchet throw toward an arena marker, the carrier secured at the belt'],
    ['Rail-mark dart thrower', 'a narrow leather dart case', 'a blunt weighted practice dart', 'slips the practice dart free beside the knee with the case mouth near the waist', 'raises the dart toward a high arena mark and shifts weight through the leading heel', 'checks the line to a target with the dart raised beside the cheek'],
    ['Gate-line knife thrower', 'a small canvas knife roll', 'a broad blunt throwing knife', 'turns the torso sideways with the throwing knife folded under the elbow', 'straightens the forearm to rehearse a compact throw with the knife still in its fingers', 'turns back from the arena rail with the throwing knife loose in one hand'],
    ['Ring-cast performer', 'a short braided ring carrier', 'a flat bronze throwing ring', 'balances the throwing ring upright in one hand, elbow low and both feet firmly grounded', 'rolls the wrist to bring the same ring level and extends it toward an unseen mark', 'sets up a ring throw with the free hand low beside the belt'],
  ],
  Spirit: [
    ['Arena vow caller', 'a bronze handbell', '', 'bows the head over the bell at waist height, both heels set', 'turns the bell outward and lifts the face in a measured call toward the arena', 'carries the bell across the arena threshold and turns its mouth outward'],
    ['Sandside standard bearer', 'a short wooden oath standard', '', 'sets the hooked elbow close with the short standard upright at the near hip', 'turns the torso to present the standard low across the arena line', 'bows from the waist with the short standard level across the ribs'],
    ['Gate invocation keeper', 'a small carved ritual disk', '', 'holds the ritual disk flat below the chest and draws the chin down', 'turns the disk upright as the forearms open in a steady invoking gesture', 'raises the ritual disk toward the stands with one heel turned aside'],
    ['Ring-sign performer', 'a short carved ritual baton', '', 'folds the ritual baton against the inner forearm and pitches one shoulder forward', 'opens the shoulder and extends the baton low in a deliberate arena invocation', 'steps in from a tunnel with the baton visible along the arm'],
  ],
  Magic: [
    ['Arena casting duelist', 'a short ash casting wand', '', 'draws the wand into a compact warding position beside the front elbow', 'turns the wrist through a sharp forward casting mark, both feet grounded', 'faces the stands while holding the wand crosswise below the chest'],
    ['Sand-circle caster', 'a small faceted focus stone', '', 'cups the focus stone near the waist in a low ready casting stance', 'rises through the knees and presents the stone toward an arena mark', 'holds the stone at the base of the throat while checking the arena line'],
    ['Gate-signet caster', 'a narrow bronze casting rod', '', 'braces the casting rod against a turned shoulder with the tip low', 'turns toward the front and draws the rod through a small downward sign', 'arrives beside a low arena rail with the rod angled inward'],
    ['Arena seal performer', 'a flat carved casting seal', '', 'balances the casting seal flat between both hands with the torso turned', 'rolls the seal edge forward and extends the forearms in a compact casting sign', 'holds the casting seal flat across the palms as the torso turns toward the stands'],
  ],
};
const meleeStrike = [
  ['sets the short arena sword across the ribs, with one heel ahead and one elbow tucked', 'shifts onto the leading heel and slices the short arena sword right below shoulder height'],
  ['holds the training mace beside the near hip and coils the shoulders against the rear foot', 'drives the training mace to the right through a short rising beat, both feet inside the original stance'],
  ['turns the hooked practice blade inward along the forearm and dips the far shoulder', 'rolls right toward the other foot and carries the hooked practice blade through a close rising cut'],
  ['sets the practice axe upright at waist height and rocks back on a bent knee', 'turns the ribs right and brings the practice axe down in a short diagonal cut'],
];
const settings = [
  'a broad painted arena fragment with packed sand, tiered stone seating and a low shaded entry arch',
  'a small fragment of a rope-marked arena rail and a strip of worn level sand',
  'a painted arena gate with shallow steps and pennants above the sand, fading at the sides',
  'a small wedge of the arena’s chalk-marked starting line beside a low wooden rail',
];
// D-1103 points 1518–1519. This inventory is the untouched capture at amendment.
// Historical, stock and designer-approved looks retain their original specs.
const eligible = new Set(JSON.parse(readFileSync(new URL('./combat-arena-ids.json', import.meta.url))));
const seed = text => createHash('sha256').update(text).digest().readUInt32BE();
const carriedRanged = new Set(['idle', 'idle-b', 'rest', 'rest-b', 'leisure', 'serious', 'hurt', 'celebrate', 'walk', 'walk-b']);

function keepsakePouch(details) {
  const object = details.replace(
    /, (?:knotted into a short loop on the outer belt|captured in a small stitched cloth mount at the shoulder|visible inside a shallow buttoned mesh pouch on the belt)$/,
    '',
  );
  return object + ', visible inside a shallow buttoned mesh pouch on the belt';
}

export function applyCombatArena(look) {
  if (!eligible.has(look.id) || look.origin !== 'new' || look.legacyKey || look.designerApproved) return;
  const group = look.id.replace(/-\d+$/, '');
  const options = drills[look.skill];
  if (!options) throw new Error(look.id + ': a combat arena look must have a combat skill');
  const n = (seed(group) + look.slot) % options.length;
  const [title, equipment, thrown, a, b, quiet] = options[n];
  const entry = { gear: equipment, throwPiece: thrown, family: title, kind: 'hand',
    a, b, splash: n === 1 ? a : n === 2 ? b : quiet };
  const choose = (role, choices) => {
    if (role === 'attack' && look.skill === 'Melee') return [title, ...meleeStrike[n]];
    const allowed = role === 'attack' && look.skill === 'Magic' && equipment.includes('focus stone')
      ? choices.filter(choice => choice[0] !== 'free-palm-sign') : choices;
    return allowed[(seed(group + '/' + role) + look.slot) % allowed.length];
  };
  const { poses, families, splash } = writePoses(entry, look.restraint, look.skill, choose,
    { expression: look.spec.expression, faces: look.spec.faces });
  if (thrown) {
    const carrier = equipment.replace(/^a /, 'the ');
    for (const role of carriedRanged) {
      const parts = poses[role].split('; ');
      parts[1] = `${thrown} stays stowed in ${carrier} at the belt`;
      poses[role] = parts.join('; ');
    }
    for (const role of ['windup', 'attack']) {
      const parts = poses[role].split('; ');
      parts[1] = `${thrown} stays in the throwing hand, ${carrier} stays at the belt`;
      poses[role] = parts.join('; ');
    }
  }
  const name = look.name.replace(/^(.+?) · /, `${look.name.split(' ')[0]} ${title.toLowerCase()} · `);
  const concept = look.concept.replace(/, now .*? in the hold;/,
    `, now a gladiator performing ${title.toLowerCase()} drills in the hold's arena;`);
  const gear = thrown ? `${thrown} and ${equipment} fastened at the belt` : equipment;
  Object.assign(look, { name, concept, workTrade: look.skill, splash, poses,
    sources: { ...look.sources, work: `arena combat: ${title}` },
    families: { ...look.families, ...families },
    vignette: settings[n],
    splashScene: { kind: n === 0 || n === 3 ? 'quiet' : 'work', phase: title.toLowerCase() },
    spec: { ...look.spec, thrall: true, name, gear, details: keepsakePouch(look.spec.details),
      personality: look.spec.persona + '; ' + concept,
      _kit: thrown ? [thrown, equipment] : [equipment] },
  });
}
