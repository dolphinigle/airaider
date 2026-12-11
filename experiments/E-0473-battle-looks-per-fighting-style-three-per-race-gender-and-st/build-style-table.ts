import { applyMercSplashScenes, mercCatalogJson } from '../../v6/tools/merc-looks/splash-scenes.mjs';
// D-1250 / E-0484: extend the three E-0473 slots to six. E-0487 corrects overlapping faces and visual fit.
// Run from the repo root: v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGHT_STYLES, GENDERS, RACES, isBattleSkill, type BattleSkill } from '../../v5/src/engine/data/content';
import { buildingWorkFor, preservedWork } from '../../v6/tools/merc-looks/work-poses';
import { ARCHETYPES } from '../../v5/src/engine/roster/archetypes';
import { ART_RACE } from '../../v5/src/engine/roster/body';
import { cuts, localMaterials } from '../E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/concept-seeds.mjs';
import { matchPersonas } from '../E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/persona-match';
import { CLUSTERS, POSE_KIT, STYLE_SEEDS, VISUAL_ARCHETYPES } from './style-seeds.mjs';

const root = join(__dirname, '../..');
const experiments = join(root, 'experiments');
const legacy = join(experiments, readdirSync(experiments).find(name => name.startsWith('E-0354-'))!);
const corrections = join(experiments, readdirSync(experiments).find(name => name.startsWith('E-0487-'))!);
const tools = join(root, 'v6/tools/merc-looks');
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function writeApprovedWorkMappings(looks: Record<string, any>) {
  const mapping = json(join(tools, 'mapping.json'));
  for (const [id, look] of Object.entries(looks)) {
    if (!look.designerApproved || look.styleLook || isBattleSkill(look.skill)) continue;
    const aliases = mapping[id.split('/')[0]]?.[slug(look.skill)];
    assert(aliases && look.archetypes?.length, `${id}: missing approved work mapping`);
    for (const name of look.archetypes) {
      assert(Object.hasOwn(aliases, name), `${id}: ineligible approved archetype ${name}`);
      aliases[name] = id;
    }
  }
  writeFileSync(join(tools, 'mapping.json'), JSON.stringify(mapping, null, 2) + '\n');
}
const hash = (text: string) => createHash('sha256').update(text).digest().readUInt32BE();
const by = <T>(rows: T[], key: (row: T) => string) => [...rows].sort((a, b) => hash(key(a)) - hash(key(b)));
const count = (values: string[]) => values.reduce((n, v) => ({ ...n, [v]: (n[v] ?? 0) + 1 }), {} as Record<string, number>);
const initial = (text: string) => text.slice(0, 1).toUpperCase() + text.slice(1);
function apportioned(weights: Record<string, number>, total: number) {
  const sum = Object.values(weights).reduce((a, b) => a + b, 0);
  const ideal = Object.entries(weights).map(([key, w]) => ({ key, value: w * total / sum }));
  const out = Object.fromEntries(ideal.map(({ key, value }) => [key, Math.floor(value)]));
  const rest = total - Object.values(out).reduce((a, b) => a + b, 0);
  ideal.sort((a, b) => (b.value % 1) - (a.value % 1)).slice(0, rest).forEach(({ key }) => out[key]++);
  return out;
}

// E-0450 build-table.ts, unchanged: the temperament groups, body words, face expressions, dress trims and race skin rules.
const byTemperament: Record<string, string> = {
  'Earnest worker': 'Careful', Cold: 'Guarded', Fearful: 'Guarded', Shy: 'Guarded', Resentful: 'Guarded', Resigned: 'Steady',
  Enduring: 'Steady', Unruffled: 'Steady', Devoted: 'Gentle', Docile: 'Gentle', Serene: 'Gentle', Defiant: 'Bold', Menacing: 'Bold',
  Masochistic: 'Bold', Charmer: 'Showy', 'Captured noble': 'Showy', Dramatic: 'Showy', 'Cheerful survivor': 'Showy', Obsessive: 'Uncanny', Schemer: 'Uncanny',
};
const clusterOf = (group: string) => Object.entries(CLUSTERS).find(([, groups]) => (groups as string[]).includes(group))![0];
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
  Careful: 'furrowed brow and focused eyes', Bold: 'level chin and confident half grin', Showy: 'sweeping grin and raised cheek',
  Guarded: 'lowered brows and a watchful side glance', Steady: 'relaxed shoulders and a small assured smile',
  Gentle: 'soft eyes and a generous smile', Uncanny: 'knowing smile and sharply angled head',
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
const skinRule: Record<string, string> = {
  catkin: 'A feline head, furred body and long tail on men. Human skin, cat ears and a visible long tail on women.',
  wolfkin: 'A lupine head, furred body and bushy tail on men. Human skin, wolf ears and a visible bushy tail on women.',
  dragonkin: 'A reptilian face, scales and a visible tail on men. Human skin, horns and a visible tail on women.',
  orc: 'Green skin and small orc tusks.', elf: 'A humanlike face with long pointed ears.',
};
const maleBulgeBodies = new Set(['bara', 'musclegut', 'bear']);
// Fighters wear the battle cuts first (E-0450's skillFit for a battle skill); the rest of the table's quota follows.
const battleFit = ['armored', 'military', 'skintight', 'revealing', 'skimpy'];
const SPECIAL = ['Natural weapons', 'Beast form'];
const BEASTS = new Set(['wolfkin', 'catkin', 'dragonkin']);

/** The style's row key in E-0354 (v5 roster STYLE_ART; Unorthodox has one per class, Spirit's Nature is spirit-nature). */
function styleKey(style: string, skill: string) {
  if (style === 'Unorthodox') return `unorthodox-${skill.toLowerCase()}`;
  if (['Fire', 'Frost', 'Lightning', 'Dark', 'Elemental', 'Blood'].includes(style)) return `${slug(style)}-magic`;
  if (style === 'Nature' && skill === 'Spirit') return 'spirit-nature';
  return slug(style);
}
const seedsFor = (style: string, skill: string) => STYLE_SEEDS[style === 'Unorthodox' ? `Unorthodox:${skill}` : style];
const poseKitFor = (style: string, skill: string) => POSE_KIT[style === 'Unorthodox' ? `Unorthodox:${skill}` : style];

const looks: Record<string, any> = json(join(tools, 'looks.json'));
if (process.argv.includes('--approved-work-only')) {
  writeApprovedWorkMappings(looks);
  process.exit(0);
}
// An expanded run retains its original three IDs and old assignment digits in each row.
const previous = json(join(tools, 'style-mapping.json'));
const savedWork = new Map(Object.entries(looks).filter(([, look]) => look.sixLook && look.work)
  .map(([id, look]) => [id, look.work]));
for (const id of Object.keys(looks)) if (looks[id].sixLook) delete looks[id];
const faceCorrections: Record<string, { appearance: string; appearanceSource: string }> =
  json(join(corrections, 'concept-face-corrections.json'));
const appliedFaces = new Set<string>();
const names = ARCHETYPES.map(a => a.name).sort();
for (const personas of Object.values(VISUAL_ARCHETYPES)) {
  assert(personas.every(name => names.includes(name)), personas.join(', '));
}
const previousIndex = new Map<string, number>(previous.archetypes.map((name: string, index: number) => [name, index]));
const compact: Record<string, Record<string, Record<string, [(string | null)[], string, string]>>> = {};
const quotaTables = json(join(legacy, 'quotas-v4.json')).tables;
const audit: Record<string, any> = { fresh: 0, tables: {} };

for (const race of RACES) for (const gender of GENDERS) {
  const artRace = ART_RACE[race];
  const table = `${artRace}-${gender}`;
  const male = gender === 'man';
  const quota = quotaTables[table];
  const native: any[] = json(join(legacy, 'table', `${table}.json`));
  const specs = json(join(legacy, 'specs', `${table}.json`));
  const identity = native.filter(row => !(artRace === 'catkin' && male && row.furry !== 'furry'));
  const legal = ARCHETYPES.filter(a => a.gender === 'any' || a.gender === gender);
  const dress = ({ northerner: 'northern', westerner: 'western', easterner: 'eastern', southerner: 'southern' } as Record<string, string>)[artRace] ?? artRace;
  type Slot = { skill: BattleSkill; style: string; key: string; entries: any[]; original: string };
  const slots: Slot[] = [];
  const fresh: any[] = [];

  for (const skill of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) {
    for (const style of FIGHT_STYLES[skill]) {
      if (SPECIAL.includes(style) && (style === 'Natural weapons') !== BEASTS.has(artRace)) continue;
      const key = styleKey(style, skill);
      const row = native.find(r => r.key === key);
      assert(row, `${table}/${key}`);
      const [previousIds, previousDigits, originalDigits = previousDigits] = previous.tables[table][slug(skill)][style];
      const original = names.map(name => originalDigits[previousIndex.get(name) ?? -1] ?? '-').join('');
      const ids: (string | null)[] = previousIds.slice(0, 3);
      const entries = ids.map(id => id
        ? { id, ...looks[id] }
        : { id: null, name: row.name, legacyFamily: row.archetype_family, sourcePersonality: row.personality, sourceTwist: row.twist,
            sourceTemperament: ARCHETYPES.find(a => a.name === row.archetype_family)?.temperament,
            preferredGroup: byTemperament[ARCHETYPES.find(a => a.name === row.archetype_family)?.temperament ?? ''] ?? 'Steady',
            face: specs[key]?.expression ?? '', action: specs[key]?.poses?.splash ?? '', kit: specs[key]?.gear ?? '' });
      const seeds = seedsFor(style, skill);
      assert.equal(seeds.length, 6, style);
      const unused = by(seeds.filter(seed => !entries.some(e => e.seedName === seed[1])), seed => `${table}/${key}/${seed[1]}`);
      for (const [group, title, silhouette, kit, action, palette, work, extra = {}] of unused.slice(0, 3)) {
        const n = entries.length + 1, id = `${table}/${key}-${n}`;
        const entry: any = {
          id, styleLook: true, sixLook: true, style, styleKey: key, name: title, seedName: title, skill, race, gender,
          group, preferredGroup: group, slot: n, silhouette, kit, action, palette, face: faceExpression[group],
          work: savedWork.get(id) ?? { trade: work[0], a: work[1], b: work[2] }, poseKit: extra.pose ?? poseKitFor(style, skill),
          windup: extra.windup, attack: extra.attack, legacyKey: null, legacySource: null, completeV5Set: false,
          bulge: male ? 'none' : null, bodyHair: null, archetypeCount: 0,
        };
        entries.push(entry);
        fresh.push(entry);
      }
      assert.equal(entries.length, 6, `${table}/${key}`);
      assert.equal(new Set(entries.map(e => clusterOf(e.preferredGroup))).size >= 2, true, `${table}/${key}: clusters`);
      slots.push({ skill, style, key, entries, original });
    }
  }

  for (const slot of slots) {
    const used = new Set<string>(slot.entries.filter(e => e.sixLook && savedWork.has(e.id))
      .map(e => e.work.source).filter(Boolean));
    for (const e of slot.entries.filter(x => x.sixLook && !savedWork.has(x.id) && !preservedWork.has(x.seedName))) {
      e.work = buildingWorkFor(e.work.trade, e.id, slot.style === 'Animal companion', used);
      used.add(e.work.source);
    }
  }

  // Improve within-style variety with quota-preserving swaps between new concepts.
  function spread(field: 'body' | 'clothingFamily') {
    const pairs = slots.flatMap(slot => slot.entries.filter(e => e.sixLook).map(e => ({ slot, e })));
    const times = (slot: Slot, value: string) => slot.entries.filter(e => e[field] === value).length;
    const variety = (slot: Slot) => new Set(slot.entries.map(e => e[field]).filter(Boolean)).size;
    for (const { slot, e } of pairs) {
      const value = e[field];
      if (times(slot, value) < 2) continue;
      const donor = pairs.find(({ slot: other, e: alt }) =>
        other !== slot && !times(slot, alt[field]) &&
        (!times(other, value) || times(other, alt[field]) > 1 || variety(other) > variety(slot) + 1));
      if (donor) [e[field], donor.e[field]] = [donor.e[field], value];
    }
  }

  // Bodies: the table's E-0354 body quota over the new rows, no body twice within one style where the quota allows.
  const bodyPool = by(Object.entries(apportioned(quota.body, fresh.length)).flatMap(([b, n]) => Array<string>(n).fill(b)).map((b, i) => ({ b, i })),
    ({ i }) => `${table}/style-body/${i}`).map(r => r.b);
  for (const slot of slots) for (const e of slot.entries.filter(x => x.sixLook)) {
    const used = slot.entries.map(x => x.body).filter(Boolean);
    const i = bodyPool.findIndex(b => !used.includes(b));
    e.body = bodyPool.splice(i < 0 ? 0 : i, 1)[0];
  }
  spread('body');
  // Large bulge: E-0450's shares (a third of the heavy men, the hunk share of large_hunk / 45), over the new rows.
  if (male) {
    const pick = (pred: (e: any) => boolean, goal: number) => {
      // The fitted splash needs an unobstructed front and a grounded stance.
      const candidates = fresh.filter(e => pred(e) && !/\b(?:kneels?|crouches?|sits?|kicks?|spins?|twirls?)\b|across the body|before the body/i.test(e.action));
      assert(candidates.length >= goal, `${table}: fitted splash positions`);
      by(candidates, e => `${e.id}/bulge`).slice(0, goal).forEach(e => { e.bulge = 'large'; });
    };
    pick(e => maleBulgeBodies.has(e.body), Math.round(fresh.filter(e => maleBulgeBodies.has(e.body)).length / 3));
    pick(e => e.body === 'hunk', Math.round(fresh.length * (quota.bulge?.large_hunk ?? 0) / 45));
  }
  // Clothing families: the table's quota over the new rows, battle cuts first, no family twice within one style.
  const cutsLeft = apportioned(quota.clothing, fresh.length);
  for (const slot of slots) {
    const worn = new Set(slot.entries.map(e => e.clothingFamily).filter(Boolean));
    for (const e of slot.entries.filter(x => x.sixLook)) {
      const options = by(Object.keys(cutsLeft).filter(k => cutsLeft[k] > 0), k => `${e.id}/${k}`)
        .sort((a, b) => Number(worn.has(a)) - Number(worn.has(b)) || Number(battleFit.includes(b)) - Number(battleFit.includes(a)) || cutsLeft[b] - cutsLeft[a]);
      e.clothingFamily = options[0];
      assert(e.clothingFamily && cuts[e.clothingFamily], `${e.id}: clothing`);
      cutsLeft[e.clothingFamily]--;
      worn.add(e.clothingFamily);
    }
  }
  spread('clothingFamily');
  // Heritage, face, skin, height and dress: E-0450's fresh-look rules.
  const exemplars = identity.filter(row => row.heritage);
  const heritages = exemplars.length
    ? by(Object.entries(apportioned(count(exemplars.map(r => r.heritage)), fresh.length)).flatMap(([h, n]) => Array<string>(n).fill(h)).map((h, i) => ({ h, i })), ({ i }) => `${table}/style-heritage/${i}`).map(r => r.h)
    : [];
  const own = new Set(by(fresh, e => `${e.id}/dress`).slice(0, exemplars.length ? Math.round(fresh.length * .55) : 0));
  const faceUse = new Map<string, number>();
  const dressUse = new Map<string, number>();
  const hairCycle = ['standard', 'light', 'no', 'no'];
  fresh.forEach((e, i) => {
    const heritage = heritages[i] ?? '';
    const pool = by(identity.filter(row => (row.heritage ?? '') === heritage), row => `${e.id}/face/${row.key}`)
      .sort((a, b) => (faceUse.get(a.key) ?? 0) - (faceUse.get(b.key) ?? 0));
    const icon = pool[0];
    const iconSpec = specs[icon.key];
    assert(iconSpec, e.id);
    faceUse.set(icon.key, (faceUse.get(icon.key) ?? 0) + 1);
    const other = by(Object.keys(dressDetails).filter(s => s !== dress), s => `${e.id}/trim/${s}`).sort((a, b) => (dressUse.get(a) ?? 0) - (dressUse.get(b) ?? 0))[0];
    e.dress = exemplars.length && !own.has(e) ? other : dress;
    dressUse.set(e.dress, (dressUse.get(e.dress) ?? 0) + 1);
    const trim = dressDetails[e.dress][hash(e.id + '/trim-detail') % 3];
    e.heritage = heritage;
    e.skin = icon.skin ?? '';
    e.appearance = `Striking adult features. ${iconSpec.face}`;
    e.appearanceSource = `E-0354/specs/${table}.json#${icon.key}`;
    e.raceDepiction = skinRule[artRace] ?? `${initial(heritage)} features; ${e.skin} skin.`;
    const heights = by(native.filter(row => row.body === e.body && row.height_cm), row => `${e.id}/height/${row.key}`);
    e.heightCm = heights[0]?.height_cm ?? iconSpec.height_cm;
    e.heightSource = `E-0354/table/${table}.json#${heights[0]?.key ?? icon.key}`;
    if (table === 'northerner-man') e.bodyHair = ['lean', 'slender'].includes(e.body) ? 'no' : hairCycle[hash(e.id + '/hair') % 4];
    const words = e.body === 'slender' && !male ? 'slender adult woman with a small bust, long legs and a defined waist; a sharp mature face' : bodyWords[e.body];
    const hair = e.bodyHair === 'standard' ? ' Thick chest and body hair.' : e.bodyHair === 'light' ? ' A light dusting of body hair.' : '';
    e.bodyDescription = `${initial(words)}.${e.skin ? ' ' + initial(e.skin) + ' skin.' : ''}${hair}`;
    const materials = localMaterials[artRace];
    e.kit += `. Finish the carried tools or hard fittings in ${materials[hash(e.id + '/kit-material') % materials.length]}.`;
    const cutPool = cuts[e.clothingFamily][gender];
    let cut = cutPool[hash(e.id + '/garment-cut') % cutPool.length];
    if (male && e.bulge === 'large') {
      cut = cut.split(/,? (?:over |and |with full legs)/)[0].replace(/, tapered riding trousers$/, '');
      if (/one-piece|breeches/i.test(cut)) cut = 'a short fitted leather work vest';
      e.clothes = `${cut}, fitted opaque breeches with an uninterrupted front, and ${trim}. Add ${e.silhouette}, attached clear of the front.`;
    } else {
      e.clothes = `${cut}; ${trim}; ${e.silhouette}.`;
    }
    if (BEASTS.has(artRace)) e.clothes = e.clothes.replace(/\.$/, '') + '; side-fastened back split keeps the tail visible.';
    if (heritage) e.name = `${initial(heritage)} ${e.name.toLowerCase()}`;
  });

  compact[table] = {};
  for (const slot of slots) {
    for (const entry of slot.entries) {
      const change = entry.id && faceCorrections[entry.id];
      if (!change) continue;
      assert(entry.styleLook && !entry.legacyKey, entry.id);
      Object.assign(entry, change);
      if (!entry.sixLook) Object.assign(looks[entry.id], change);
      appliedFaces.add(entry.id);
    }
    const profiles = slot.entries.map(e => ({
      ...e,
      visualArchetypes: VISUAL_ARCHETYPES[e.seedName],
      visualCues: e.seedName ? `${e.seedName} ${e.silhouette}` : undefined,
    }));
    const { picked } = matchPersonas(legal, profiles, a => byTemperament[a.temperament]!);
    const aliases = new Map(legal.map((a, i) => [a.name, picked[i]]));
    assert.equal(new Set(slot.entries.map(e => e.id)).size, 6, `${table}/${slot.key}: duplicate IDs`);
    const authored = slot.entries.filter(e => e.seedName && e.styleLook);
    for (const field of ['seedName', 'silhouette', 'action']) {
      assert.equal(new Set(authored.map(e => e[field])).size, authored.length, `${table}/${slot.key}: duplicate ${field}`);
    }
    assert(slot.entries.every((_, i) => picked.includes(i)), `${table}/${slot.key}: an unused look`);
    // Approved playtest art extends the six authored options without rebalancing their concepts.
    const approved = Object.entries(looks).filter(([, entry]) => entry.designerApproved &&
      entry.race === race && entry.gender === gender && entry.skill === slot.skill && entry.style === slot.style);
    for (const [id, entry] of approved) {
      assert(!slot.entries.some(e => e.id === id), `${id}: approved look already occupies a base slot`);
      const index = slot.entries.length;
      assert(index < 10, `${table}/${slot.key}: assignment digits support at most ten looks`);
      assert(entry.archetypes?.length, `${id}: missing approved archetypes`);
      for (const name of entry.archetypes) {
        assert(aliases.has(name), `${id}: ineligible approved archetype ${name}`);
        aliases.set(name, index);
      }
      slot.entries.push({ id, ...entry });
    }
    const people = slot.entries.map((_, i) => legal.filter(a => aliases.get(a.name) === i).map(a => a.name));
    (compact[table][slug(slot.skill)] ??= {})[slot.style] = [
      slot.entries.map(e => e.id),
      names.map(n => aliases.get(n) ?? '-').join(''),
      slot.original,
    ];
    slot.entries.forEach((entry, i) => {
      entry.styleArchetypes = people[i];
      if (!entry.sixLook) return;
      const { id, styleArchetypes, ...row } = entry;
      assert(!looks[id], id);
      const artPersona = VISUAL_ARCHETYPES[entry.seedName]?.find((name: string) => styleArchetypes.includes(name));
      looks[id] = { ...row, ...(artPersona ? { artPersona } : {}), archetypeCount: styleArchetypes.length, archetypes: styleArchetypes };
    });
  }
  audit.fresh += fresh.length;
  audit.tables[table] = {
    styles: slots.length, fresh: fresh.length, bodies: count(fresh.map(e => e.body)), clothing: count(fresh.map(e => e.clothingFamily)),
    largeBulge: fresh.filter(e => e.bulge === 'large').length,
    perLook: slots.map(s => `${s.key}: ${s.entries.map(e => `${e.id ?? 'stock'}(${e.preferredGroup}, ${e.styleArchetypes.length})`).join(' / ')}`),
  };
}

assert.equal(appliedFaces.size, Object.keys(faceCorrections).length);
applyMercSplashScenes(Object.fromEntries(Object.entries(looks).filter(([, look]) => !look.designerApproved)));
// A combat catalog rebuild also retains explicit assignments for approved noncombat concepts.
writeApprovedWorkMappings(looks);
writeFileSync(join(tools, 'looks.json'), mercCatalogJson(looks));
writeFileSync(join(tools, 'style-mapping.json'), JSON.stringify({ archetypes: names, tables: compact }) + '\n');
writeFileSync(join(corrections, 'raw/concept-style-builder-audit.json'), JSON.stringify(audit, null, 2) + '\n');
console.log(JSON.stringify({ fresh: audit.fresh, tables: Object.keys(audit.tables).length }));
