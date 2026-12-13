import { applyMercSplashScenes, mercCatalogJson } from '../../v6/tools/merc-looks/splash-scenes.mjs';
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_SKILLS, GENDERS, RACES, isBattleSkill, raceLabel, type SkillName } from '../../v5/src/engine/data/content';
import { ARCHETYPES } from '../../v5/src/engine/roster/archetypes';
import { ART_RACE } from '../../v5/src/engine/roster/body';
import { cuts, localMaterials, ranged, signatures, work } from './concept-seeds.mjs';
import { matchPersonas } from './persona-match';

const root = join(__dirname, '../..');
const experiments = join(root, 'experiments');
const legacy = join(experiments, readdirSync(experiments).find(name => name.startsWith('E-0354-'))!);
const destination = join(root, 'v6/tools/merc-looks');
const stocks = join(root, 'v5/public/img/units');
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const previousLooks: Record<string, any> = existsSync(join(destination, 'looks.json')) ? json(join(destination, 'looks.json')) : {};
const approvedLooks = Object.entries(previousLooks).filter(([, look]) => look.designerApproved);
const workExpansions = Object.entries(previousLooks).filter(([, look]) => look.workExpansion);
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const hash = (text: string) => createHash('sha256').update(text).digest().readUInt32BE();
const count = (values: string[]) => values.reduce((counts, value) => ({ ...counts, [value]: (counts[value] ?? 0) + 1 }), {} as Record<string, number>);
const requiredExports = 'idle idle-b walk walk-b windup attack hurt celebrate serious leisure rest rest-b work work-b splash face face-happy face-serious face-shocked'.split(' ');
const quotaTables = json(join(legacy, 'quotas-v4.json')).tables;
const palette = (colors: string[][]) => colors.map(([name, hex]) => ({ name, hex }));
const groups = ['Careful', 'Bold', 'Showy', 'Guarded', 'Steady'];
const byTemperament: Record<string, string> = {
  'Earnest worker': 'Careful', Cold: 'Guarded', Fearful: 'Guarded', Shy: 'Guarded',
  Resentful: 'Guarded', Resigned: 'Steady', Enduring: 'Steady', Unruffled: 'Steady',
  Devoted: 'Gentle', Docile: 'Gentle', Serene: 'Gentle', Defiant: 'Bold', Menacing: 'Bold',
  Masochistic: 'Bold', Charmer: 'Showy', 'Captured noble': 'Showy', Dramatic: 'Showy',
  'Cheerful survivor': 'Showy', Obsessive: 'Uncanny', Schemer: 'Uncanny',
};
const workGroup = (group: string) => group === 'Gentle' ? 'Steady' : group === 'Uncanny' ? 'Guarded' : group;
const legacyFamilies: Record<string, string> = {
  'calm professional': 'Steady', 'jaded cynic': 'Steady', 'bishop cynic': 'Guarded',
  'stoic warrior': 'Steady', 'holy saint': 'Gentle', 'ancient sage': 'Careful',
  'craftsman': 'Careful', 'strict perfectionist': 'Careful', 'strict disciplinarian': 'Careful',
  'genius scientist': 'Careful', 'earnest hard worker': 'Careful', 'hot-blooded hero': 'Bold',
  'gruff grump': 'Guarded', 'sly rogue': 'Uncanny', 'smiling schemer': 'Uncanny',
  'innocent sweetheart': 'Gentle', 'sadistic villain': 'Bold', 'golden himbo': 'Gentle',
  'divine entity': 'Uncanny', 'idol / diva': 'Showy', 'hero otaku': 'Showy', 'lazy slacker': 'Steady',
};
const canonicalTemperament = new Map(ARCHETYPES.map(a => [a.name, a.temperament]));
const knownFamilies = new Map(ARCHETYPES.map(a => [a.name, byTemperament[a.temperament]]));
function familyGroup(family: string, reserves: string) {
  return legacyFamilies[family] ?? knownFamilies.get(family) ?? knownFamilies.get(family.split(' / ')[0]) ?? reserves;
}

const meleeKeys = ['two-handed-heavy', 'two-handed-graceful', 'polearm', 'weapon-and-shield', 'dual-wield', 'unarmed'];
const bodyWords: Record<string, string> = {
  hunk: 'athletic adult man with a V-shaped torso, defined chest and narrow waist',
  bara: 'massively muscular adult man with a wide chest, very thick shoulders and heavy thighs',
  musclegut: 'thickly muscled adult man with a strong round belly and broad chest',
  bear: 'broad heavyset adult man with a full middle, wide back and powerful arms',
  lean: 'corded, lean adult man with a compact chest and long sinewy arms',
  mature: 'mature adult man with a strong chest, lined face and filled-out waist',
  slender: 'long-limbed slender adult with a narrow waist and long torso',
  curvy: 'curvy adult woman with a defined waist, rounded hips and a full bust',
  voluptuous: 'full-figured adult woman with a very full bust, defined waist and generous hips',
  athletic: 'athletic adult woman with strong shoulders and legs and a firm, medium bust',
  thick: 'heavyset adult woman with a soft waist, full bust, sturdy legs and broad hips',
};
const faceExpression: Record<string, string> = {
  Careful: 'furrowed brow and focused eyes', Bold: 'level chin and confident half grin',
  Showy: 'sweeping grin and raised cheek', Guarded: 'lowered brows and a watchful side glance',
  Steady: 'relaxed shoulders and a small assured smile', Gentle: 'soft eyes and a generous smile',
  Uncanny: 'knowing smile and sharply angled head',
};
const dressDetails: Record<string, string[]> = {
  northern: ['a punched pewter toggle at the shoulder', 'embroidered birch-leaf cuff bands', 'a narrow tablet-woven border'],
  western: ['a narrow scalloped edge at the collar', 'tooled fleur-shaped shoulder buckles', 'slashed doublet-style sleeve panels'],
  eastern: ['a cloud-pattern silk cuff facing', 'an overlapping wrap collar', 'a short knotted cord fastening at the shoulder'],
  southern: ['hammered sun discs on the shoulder seam', 'a leaf-pattern block-printed collar', 'fine shell edging around the sleeve'],
  elf: ['an arch of etched leaf panels at the collar', 'tapered leaf-shaped cuff tabs', 'a mantle fastening shaped like an unfurling fern'],
  orc: ['beaten iron rings worked into the shoulder seam', 'a wide stitched hide collar', 'beveled bone buttons on the cuffs'],
  wolfkin: ['a raised braided shoulder seam', 'weathered braid at the cuffs', 'hammered crescent tabs on the collar'],
  catkin: ['glass beads stitched into a narrow cuff', 'fan-shaped protective elbow stitching', 'brass claws around a collar clasp'],
  dragonkin: ['a narrow overlapping brass scale cuff', 'an embossed bronze shoulder clasp', 'a geometric enamel collar edge'],
};
const maleBulgeBodies = new Set(['bara', 'musclegut', 'bear']);
const skinRule: Record<string, string> = {
  catkin: 'A feline head, furred body and long tail on men. Human skin, cat ears and a visible long tail on women.',
  wolfkin: 'A lupine head, furred body and bushy tail on men. Human skin, wolf ears and a visible bushy tail on women.',
  dragonkin: 'A reptilian face, scales and a visible tail on men. Human skin, horns and a visible tail on women.',
  orc: 'Green skin and small orc tusks.',
  elf: 'A humanlike face with long pointed ears.',
};
const initial = (text: string) => text.slice(0, 1).toUpperCase() + text.slice(1);
const by = <T>(rows: T[], key: (row: T) => string) => [...rows].sort((a, b) => hash(key(a)) - hash(key(b)));
function apportioned(weights: Record<string, number>, total: number) {
  const sum = Object.values(weights).reduce((a, b) => a + b);
  const ideal = Object.entries(weights).map(([key, weight]) => ({ key, value: weight * total / sum }));
  const rounded = Object.fromEntries(ideal.map(({ key, value }) => [key, Math.floor(value)]));
  const remainder = total - Object.values(rounded).reduce((a, b) => a + b);
  ideal.sort((a, b) => (b.value % 1) - (a.value % 1)).slice(0, remainder).forEach(({ key }) => rounded[key]++);
  return rounded;
}

function withStockFloor(target: Record<string, number>, stock: Record<string, number>) {
  const quota = { ...target };
  for (const [key, n] of Object.entries(stock)) quota[key] = Math.max(n, quota[key] ?? 0);
  let excess = Object.values(quota).reduce((sum, n) => sum + n, 0) - Object.values(target).reduce((sum,n) => sum+n,0);
  while (excess > 0) {
    const donors = Object.keys(quota).filter(key => quota[key] > (stock[key] ?? 0))
      .sort((a,b) => (quota[b] - (target[b] ?? 0)) - (quota[a] - (target[a] ?? 0)) || quota[b] - quota[a]);
    assert(donors.length, 'Preserved stock exceeds all available concept slots');
    quota[donors[0]]--;
    excess--;
  }
  return quota;
}

type Concept = {
  name: string; seedName?: string; clothes: string; clothingFamily: string; silhouette: string; kit: string; action: string;
  palette: string | { name: string; hex: string }[]; body: string; bodyDescription: string;
  appearance: string; appearanceSource?: string; heightSource?: string; raceDepiction: string; face: string; heritage: string; skin: string; dress: string;
  heightCm: number; bulge: string | null; bodyHair: string | null; coverage: string;
  legacyKey: string | null; legacySource: string | null; legacyFamily?: string; legacyStyle?: string;
  completeV5Set: boolean; preferredGroup: string; group: string; slot: number; skill: string; race: string;
  gender: string; archetypeCount: number; sourceVariant?: number;
};
type OldRow = Record<string, any>;
const looks: Record<string, Concept> = {};
const mapping: Record<string, Record<string, Record<string, string>>> = {};
const audit: Record<string, any> = { sourceRows: 0, looks: 0, mappings: 0, reused: 0, completeStock: 0, drafts: 0, buckets: {} };
const duplicateBriefs = new Set<string>();

for (const race of RACES) for (const gender of GENDERS) {
  const artRace = ART_RACE[race];
  const table = `${artRace}-${gender}`;
  const quota = quotaTables[table];
  const native: OldRow[] = json(join(legacy, 'table', `${table}.json`));
  const specs = json(join(legacy, 'specs', `${table}.json`));
  const legal = ARCHETYPES.filter(a => a.gender === 'any' || a.gender === gender);
  assert.equal(native.length, 45, table);
  audit.sourceRows += native.length;
  const identity = native.filter(row => !(artRace === 'catkin' && gender === 'man' && row.furry !== 'furry'));
  const male = gender === 'man';
  const dress = ({ northerner: 'northern', westerner: 'western', easterner: 'eastern', southerner: 'southern' } as Record<string, string>)[artRace] ?? artRace;
  const bucket: Record<string, Concept[]> = {};
  const fresh: Concept[] = [];
  const kept: Concept[] = [];

  function legacyConcept(row: OldRow, skill: string, slot: number): Concept {
    const spec = specs[row.key];
    assert(spec, `${table}/${row.key}`);
    const legacyKey = `${table}/${row.key}`;
    const completeV5Set = requiredExports.every(suffix => existsSync(join(stocks, `${legacyKey}-${suffix}.webp`)));
    return {
      name: row.name, legacyKey, legacySource: `E-0354/table/${table}.json#${row.key}`,
      completeV5Set, heritage: row.heritage ?? '', skin: row.skin ?? '', dress: row.dress ?? '',
      appearance: spec.face, raceDepiction: skinRule[artRace] ?? row.look, face: spec.expression,
      body: row.body, bodyDescription: spec.body, heightCm: spec.height_cm,
      bulge: male ? row.bulge ?? 'none' : null, bodyHair: row.body_hair ?? null,
      silhouette: row.clothing_subtype, clothes: spec.clothes, clothingFamily: row.clothing_family, kit: spec.gear, action: spec.poses.splash,
      palette: palette(row.colors), legacyFamily: row.archetype_family, legacyStyle: row.skill,
      sourceTemperament: canonicalTemperament.get(row.archetype_family),
      sourcePersonality: row.personality, sourceTwist: row.twist,
      coverage: 'Original E-0354 clothing and source art, preserved as a matched set.',
      preferredGroup: familyGroup(row.archetype_family, 'Steady'), group: '', slot, skill, race, gender,
      archetypeCount: 0,
    };
  }

  function freshConcept(seed: string[], skill: SkillName, slot: number, group: string, variant?: number): Concept {
    const [name, silhouette, kit, action, colors] = seed;
    return {
      name, seedName: name, body: '', bodyDescription: '', appearance: '', face: faceExpression[group], heritage: '',
      skin: '', dress: '', raceDepiction: '', heightCm: 0, bulge: male ? 'none' : null, bodyHair: null,
      silhouette, clothes: silhouette, clothingFamily: '', kit, action, palette: colors, legacyKey: null, legacySource: null,
      completeV5Set: false, coverage: '', preferredGroup: group, group, slot, skill, race, gender,
      archetypeCount: 0, sourceVariant: variant,
    };
  }

  for (const skill of ALL_SKILLS) {
    const slugSkill = slug(skill);
    const battle = isBattleSkill(skill);
    let entries: Concept[];
    if (battle) {
      let rows = identity.filter(row => row.class === skill);
      if (skill === 'Melee') rows = [...meleeKeys, artRace === 'wolfkin' || artRace === 'catkin' || artRace === 'dragonkin' ? 'natural-weapons' : 'beast-form', 'single-weapon', 'unorthodox-melee']
        .flatMap(key => rows.filter(row => row.key === key)).slice(0, 7);
      entries = rows.map((row, index) => legacyConcept(row, skill, index + 1));
      if (skill === 'Ranged') {
        entries.push(...ranged.map((seed, index) => freshConcept(seed, skill, entries.length + index + 1, ['Uncanny', 'Careful'][index], index)));
      }
      for (const entry of entries) entry.group = entry.preferredGroup;
    } else {
      const seeds = work[skill];
      assert.equal(seeds.length, 5, skill);
      const stock = identity.find(row => row.key === slugSkill && row.class === 'Work');
      const old = stock && legacyConcept(stock, skill, 1);
      if (old) old.group = workGroup(old.preferredGroup);
      const drafts = seeds.flatMap((seed, index) => groups[index] === old?.group ? [] : [[seed, groups[index], index] as const]);
      entries = old ? [old] : [];
      entries.push(...drafts.map(([seed, group, index], offset) => freshConcept(seed, skill, entries.length + offset + 1, group, index)));
    }
    assert.equal(entries.length, battle ? 7 : 5, `${table}/${skill}`);
    assert.equal(new Set(entries.map(entry => entry.kit)).size, entries.length, `${table}/${skill}: kit`);
    assert.equal(new Set(entries.map(entry => entry.clothes)).size, entries.length, `${table}/${skill}: silhouette`);
    assert.equal(new Set(entries.map(entry => JSON.stringify(entry.palette))).size, entries.length, `${table}/${skill}: palette`);
    bucket[slugSkill] = entries;
    for (const entry of entries) (entry.legacyKey ? kept : fresh).push(entry);
  }

  // Preserve the old body counts exactly on stock. Fill the remaining target with new work.
  const bodyTarget = apportioned(quota.body, kept.length + fresh.length);
  const oldBodyCounts = count(kept.map(entry => entry.body));
  const bodyQuota = withStockFloor(bodyTarget, oldBodyCounts);
  const remaining = Object.entries(bodyQuota).flatMap(([body, n]) => {
    assert(n >= (oldBodyCounts[body] ?? 0), `${table} stock exceeds ${body} quota`);
    return Array<string>(n - (oldBodyCounts[body] ?? 0)).fill(body);
  });
  assert.equal(remaining.length, fresh.length);
  const orderedBodies = by(remaining.map((body, i) => ({ body, i })), ({ i }) => `${table}/body/${i}`).map(row => row.body);
  const freshOrder = by(fresh, entry => `${table}/${entry.skill}/${entry.slot}/body`);
  const taken: Concept[] = [...kept];
  for (const entry of freshOrder) {
    const siblings = taken.filter(row => row.skill === entry.skill);
    const index = orderedBodies.findIndex(body => !siblings.some(row => row.body === body));
    entry.body = orderedBodies.splice(index < 0 ? 0 : index, 1)[0];
    taken.push(entry);
  }

  const oldLarge = kept.filter(entry => entry.bulge === 'large');
  function chooseLarge(predicate: (entry: Concept) => boolean, goal: number) {
    const needed = goal - oldLarge.filter(predicate).length;
    assert(needed >= 0, `${table}: stock exceeds bulge quota`);
    const candidates = by(fresh.filter(predicate), entry => `${table}/${entry.skill}/${entry.slot}/bulge`);
    assert(candidates.length >= needed, `${table}: bulge quota infeasible`);
    candidates.slice(0, needed).forEach(entry => { entry.bulge = 'large'; });
    return goal;
  }
  const largeGoal = male ? {
    hunk: chooseLarge(entry => entry.body === 'hunk', Math.round(113 * quota.bulge.large_hunk / 45)),
    heavy: chooseLarge(entry => maleBulgeBodies.has(entry.body), Math.round(Object.entries(bodyQuota)
      .filter(([body]) => maleBulgeBodies.has(body)).reduce((sum, [, n]) => sum + n, 0) / 3)),
  } : null;

  const clothingTarget = apportioned(quota.clothing, 113);
  const oldClothing = count(kept.map(entry => entry.clothingFamily));
  const clothingQuota = withStockFloor(clothingTarget, oldClothing);
  const cutsLeft = Object.fromEntries(Object.entries(clothingQuota).map(([key, n]) => [key, n - (oldClothing[key] ?? 0)]));
  const cutUse = new Map<string, Set<string>>();
  for (const entry of by(fresh, row => `${table}/${row.skill}/${row.slot}/clothing`)) {
    const worn = cutUse.get(entry.skill) ?? new Set(kept.filter(row => row.skill === entry.skill).map(row => row.clothingFamily));
    const skillFit = isBattleSkill(entry.skill) || ['Leadership','Intimidation'].includes(entry.skill)
      ? ['armored','military','skintight','revealing']
      : ['Cooking','Crafting','Tailoring','Doctor','Smithing','Alchemy'].includes(entry.skill)
      ? ['uniform, plain','uniform, body-hugging','non-revealing, body-hugging','non-revealing, plain']
      : ['Athletics','Artistry','Negotiation','Roguery'].includes(entry.skill)
      ? ['skimpy','revealing','skintight','costume','non-revealing, body-hugging']
      : ['non-revealing, plain','non-revealing, body-hugging','revealing','skimpy','uniform, plain'];
    const dated = by(Object.keys(cutsLeft).filter(key => cutsLeft[key] > 0), key => `${table}/${entry.skill}/${entry.slot}/${key}`);
    dated.sort((a,b) => Number(worn.has(a)) - Number(worn.has(b)) || Number(skillFit.includes(b)) - Number(skillFit.includes(a)) || cutsLeft[b] - cutsLeft[a]);
    const family = dated[0];
    assert(family && cuts[family], `${table}/${entry.skill}: clothing family`);
    cutsLeft[family]--;
    worn.add(family);
    cutUse.set(entry.skill, worn);
    entry.clothingFamily = family;
  }
  assert(Object.values(cutsLeft).every(n => n === 0));

  // Reuse local race-accurate face descriptions as reference. Allocate heritage proportionally across the full table.
  const nativeExemplars = identity.filter(row => row.heritage);
  const heritageQuota = nativeExemplars.length ? apportioned(count(nativeExemplars.map(row => row.heritage)), 113) : {};
  const inherit = count(kept.map(entry => entry.heritage));
  const heritageOrder = by(Object.entries(heritageQuota).flatMap(([heritage, n]) => Array<string>(n - (inherit[heritage] ?? 0)).fill(heritage))
    .map((heritage, i) => ({ heritage, i })), ({ i }) => `${table}/heritage/${i}`).map(row => row.heritage);
  const ownDressGoal = nativeExemplars.length ? Math.round(113 * .55) : 0;
  const dressOrder = by(fresh, entry => `${table}/${entry.skill}/${entry.slot}/dress`);
  const own = new Set(dressOrder.slice(0, Math.max(0, ownDressGoal - kept.filter(entry => entry.dress === dress).length)));
  const dressChoices = Object.keys(dressDetails).filter(style => style !== dress);
  const bodyHairQuota = table === 'northerner-man' ? apportioned({ standard: 11, light: 11, no: 23 }, 113) : {};
  const alreadyHair = count(kept.map(entry => entry.bodyHair ?? ''));
  const hairTraits = Object.entries(bodyHairQuota).flatMap(([hair, n]) => Array<string>(n - (alreadyHair[hair] ?? 0)).fill(hair));
  const tieBreaker = (entry: Concept) => `${table}/${slug(entry.skill)}/${entry.slot}`;
  const northernHair = by(fresh, entry => tieBreaker(entry) + '/hair');
  if (hairTraits.length) {
    const thick = hairTraits.filter(hair => hair === 'standard').length;
    assert.equal(hairTraits.length, fresh.length);
    const heavy = northernHair.filter(entry => !['lean','slender'].includes(entry.body));
    heavy.slice(0, thick).forEach(entry => { entry.bodyHair = 'standard'; });
    northernHair.filter(entry => !entry.bodyHair).forEach((entry, index) => { entry.bodyHair = hairTraits.filter(hair => hair !== 'standard')[index]; });
  }

  const faceUsage = new Map<string, number>();
  const priorFace = new Map<string, Set<string>>();
  const dressUses = new Map<string, number>();
  for (let i = 0; i < fresh.length; i++) {
    const entry = fresh[i];
    const key = tieBreaker(entry);
    const heritage = heritageOrder[i] ?? '';
    const prior = priorFace.get(entry.skill) ?? new Set(kept.filter(row => row.skill === entry.skill).map(row => row.legacyKey!.split('/')[1]));
    const pool = by(identity.filter(row => (row.heritage ?? '') === heritage), row => `${key}/face/${row.key}`);
    pool.sort((a,b) => Number(prior.has(a.key)) - Number(prior.has(b.key)) || (faceUsage.get(a.key) ?? 0) - (faceUsage.get(b.key) ?? 0));
    const icon = pool[0];
    const silhouette = icon === undefined ? null : specs[icon.key];
    assert(silhouette, key);
    faceUsage.set(icon.key, (faceUsage.get(icon.key) ?? 0) + 1);
    prior.add(icon.key);
    priorFace.set(entry.skill, prior);
    const diffDress = by(dressChoices, style => `${key}/trim/${style}`).sort((a,b) => (dressUses.get(a) ?? 0) - (dressUses.get(b) ?? 0))[0];
    entry.dress = nativeExemplars.length && !own.has(entry) ? diffDress : dress;
    dressUses.set(entry.dress, (dressUses.get(entry.dress) ?? 0) + 1);
    const trim = dressDetails[entry.dress][hash(key + '/trim-detail') % 3];
    entry.heritage = heritage;
    entry.skin = icon.skin ?? '';
    entry.appearance = `Striking adult features. ${silhouette.face}`;
    entry.appearanceSource = `E-0354/specs/${table}.json#${icon.key}`;
    entry.raceDepiction = skinRule[artRace] ?? `${initial(heritage)} features; ${entry.skin} skin.`;
    const heightPool = by(native.filter(row => row.body === entry.body && row.height_cm), row => `${key}/height/${row.key}`);
    entry.heightCm = heightPool[0]?.height_cm ?? icon.height_cm;
    entry.heightSource = `E-0354/table/${table}.json#${heightPool[0]?.key ?? icon.key}`;
    const bodyDescription = entry.body === 'slender' && !male
      ? 'slender adult woman with a small bust, long legs and a defined waist; a sharp mature face' : bodyWords[entry.body];
    const maleHair = entry.bodyHair === 'standard' ? ' Thick chest and body hair.' : entry.bodyHair === 'light' ? ' A light dusting of body hair.' : '';
    entry.bodyDescription = `${initial(bodyDescription)}.${entry.skin ? ' ' + initial(entry.skin) + ' skin.' : ''}${maleHair}`;
    const signature = signatures[entry.skill][entry.sourceVariant!];
    assert(signature, `${key}/signature`);
    const materials = localMaterials[artRace];
    const detail = materials[hash(key + '/kit-material') % materials.length];
    entry.kit += `. Finish the carried tools or hard fittings in ${detail}.`;
    const cutPool = cuts[entry.clothingFamily][gender];
    let cut = cutPool[hash(key + '/garment-cut') % cutPool.length];
    if (male && entry.bulge === 'large') {
      // Keep the top's shape. The lower garment and front clearance are explicit.
      cut = cut.split(/,? (?:over |and |with full legs)/)[0].replace(/, tapered riding trousers$/, '');
      if (/one-piece|breeches/i.test(cut)) cut = 'a short fitted leather work vest';
      entry.clothes = `${cut}, fitted opaque breeches with an uninterrupted front, and ${trim}. Add ${signature}, attached clear of the front.`;
      entry.coverage = 'Smooth rounded fullness through the fitted fabric in the splash only. The hem and apron finish at the side of the hip. The breeches stay fully in place in all frames.';
    } else {
      entry.clothes = `${cut}; ${trim}; ${signature}.`;
      entry.coverage = male ? 'Full opaque lower coverage in every frame.' :
        'The fitted bust layer stays opaque and whole. The lower layers stay whole at the hips. Hurt-frame tears belong on sleeves, loose outer layers or below the knee.';
    }
    if (['catkin','wolfkin','dragonkin'].includes(artRace)) entry.clothes = entry.clothes.replace(/\.$/, '') + '; side-fastened back split keeps the tail visible.';
    if (heritage) entry.name = `${initial(heritage)} ${entry.name.toLowerCase()}`;
    const uniqueness = JSON.stringify([entry.name,entry.appearance,entry.clothes,entry.body,entry.kit,entry.action]);
    assert(!duplicateBriefs.has(uniqueness), key);
    duplicateBriefs.add(uniqueness);
  }

  mapping[table] = {};
  const popularity: number[] = [];
  let rebalanced = 0;
  let weakestRebalanced = Infinity;
  for (const skill of ALL_SKILLS) {
    const skillSlug = slug(skill);
    const entries = bucket[skillSlug];
    const aliases = mapping[table][skillSlug] = {};
    for (const entry of entries) {
      const id = `${table}/${skillSlug}-${entry.slot}`;
      looks[id] = entry;
    }
    const ranked = matchPersonas(legal, entries, a => {
      const group = byTemperament[a.temperament];
      assert(group, a.temperament);
      return isBattleSkill(skill) ? group : workGroup(group);
    });
    rebalanced += ranked.rescued;
    if (ranked.weakestAnchor !== null) weakestRebalanced = Math.min(weakestRebalanced, ranked.weakestAnchor);
    for (const [i, a] of legal.entries()) {
      const chosen = entries[ranked.picked[i]];
      aliases[a.name] = `${table}/${skillSlug}-${chosen.slot}`;
      chosen.archetypeCount++;
    }
    for (const entry of entries) {
      assert(entry.archetypeCount > 0, `${table}/${skill}/${entry.slot}: unused`);
      popularity.push(entry.archetypeCount);
    }
    assert.equal(new Set(entries.map(entry => entry.body)).size >= 2, true, `${table}/${skill}: body diversity`);
    assert.equal(new Set(entries.map(entry => entry.action)).size, entries.length, `${table}/${skill}: action`);
    assert.equal(Object.keys(aliases).length, legal.length);
    assert.equal(entries.reduce((n, entry) => n + entry.archetypeCount, 0), legal.length);
  }

  for (const [body, n] of Object.entries(bodyQuota)) assert.equal(count([...kept,...fresh].map(entry => entry.body))[body] ?? 0, n, `${table}/${body}`);
  for (const [heritage, n] of Object.entries(heritageQuota)) assert.equal(count([...kept,...fresh].map(entry => entry.heritage))[heritage] ?? 0, n);
  const whole = [...kept, ...fresh];
  const assigned = whole.filter(entry => entry.bulge === 'large');
  if (male && largeGoal) {
    assert(assigned.every(entry => entry.body === 'hunk' || maleBulgeBodies.has(entry.body)));
    assert.equal(assigned.filter(entry => entry.body === 'hunk').length, largeGoal.hunk);
    assert.equal(assigned.filter(entry => maleBulgeBodies.has(entry.body)).length, largeGoal.heavy);
  } else assert.equal(assigned.length, 0);
  assert(fresh.filter(entry => entry.bulge === 'large').every(entry => entry.clothes.includes('uninterrupted front') && entry.coverage.includes('splash only')));
  for (const [family, n] of Object.entries(clothingQuota)) assert.equal(count(whole.map(entry => entry.clothingFamily))[family] ?? 0, n);
  if (!male) assert(fresh.every(entry => entry.coverage.includes('bust layer stays opaque') && entry.coverage.includes('whole at the hips')));
  if (artRace === 'catkin' && male) assert(kept.every(entry => identity.some(row => row.key === entry.legacyKey?.split('/')[1])));
  if (table === 'wolfkin-man') assert.equal(looks['wolfkin-man/melee-1'].legacyKey, 'wolfkin-man/two-handed-heavy');
  audit.buckets[table] = {
    race: raceLabel(race), gender, looks: whole.length, keys: legal.length * ALL_SKILLS.length,
    stock: kept.length, completeStock: kept.filter(entry => entry.completeV5Set).length, bodyTarget, bodyQuota, clothingTarget, clothingQuota,
    largeGoal, heritageQuota, ownDress: whole.filter(entry => entry.dress === dress).length,
    bodyHair: table === 'northerner-man' ? count(whole.map(entry => entry.bodyHair ?? '')) : undefined,
    excludedStock: native.filter(row => !identity.includes(row)).map(row => row.key),
    smallestGroup: Math.min(...popularity), largestGroup: Math.max(...popularity), rebalanced,
    weakestRebalanced: Number.isFinite(weakestRebalanced) ? weakestRebalanced : null,
  };
  audit.mappings += audit.buckets[table].keys;
  audit.reused += kept.length;
  audit.completeStock += audit.buckets[table].completeStock;
  audit.drafts += fresh.length;
}
audit.looks = Object.keys(looks).length;
assert.equal(audit.looks, 2034);
assert.equal(audit.mappings, 48195);
// The source tone can select different visuals inside one coarse group.
const orcMelee = mapping['orc-woman'].melee;
assert.equal(orcMelee.sadist, 'orc-woman/melee-1');
assert.equal(orcMelee['consummate professional'], 'orc-woman/melee-4');
assert.equal(orcMelee.dandere, 'orc-woman/melee-7');
const wolfRanged = mapping['wolfkin-man'].ranged;
assert.equal(wolfRanged.cynic, 'wolfkin-man/ranged-1');
assert.equal(wolfRanged['loyal retainer'], 'wolfkin-man/ranged-2');
assert.equal(wolfRanged['nice guy'], 'wolfkin-man/ranged-5');
assert.equal(wolfRanged.perfectionist, 'wolfkin-man/ranged-7');
assert.equal(audit.reused + audit.drafts, audit.looks);
assert.equal(new Set(Object.values(looks).flatMap(look => look.legacyKey ? [look.legacyKey] : [])).size, audit.reused);

mkdirSync(destination, { recursive: true });
applyMercSplashScenes(looks);
// Keep the selected playtest concept intact, outside the original five-look quotas and scene rewrite.
for (const [id, look] of approvedLooks) {
  assert(!looks[id], `${id}: approved look collides with an original concept`);
  looks[id] = look;
  if (look.styleLook || isBattleSkill(look.skill)) continue;
  const aliases = mapping[id.split('/')[0]]?.[slug(look.skill)];
  assert(aliases && look.archetypes?.length, `${id}: missing approved work mapping`);
  for (const name of look.archetypes) {
    assert(Object.hasOwn(aliases, name), `${id}: ineligible approved archetype ${name}`);
    aliases[name] = id;
  }
}
// Authored work expansions keep their own assignments and authored splash scenes.
for (const [id, look] of workExpansions) {
  assert(!looks[id], `${id}: work expansion collides with an existing concept`);
  looks[id] = look;
}
writeFileSync(join(destination, 'mapping.json'), JSON.stringify(mapping, null, 2) + '\n');
writeFileSync(join(destination, 'looks.json'), mercCatalogJson(looks));
writeFileSync(join(__dirname, 'audit.json'), JSON.stringify(audit, null, 2) + '\n');
const template = readFileSync(join(__dirname, 'table-template.html'), 'utf8');
const payload = JSON.stringify({ looks, mapping, audit }).replace(/</g, '\\u003c');
writeFileSync(join(__dirname, 'table.html'), template.replace('/* TABLE DATA */', () => payload));
console.log(JSON.stringify({ ...audit, buckets: Object.keys(audit.buckets).length }, null, 2));
