// E-0473. Three shared battle looks per (race and gender, fighting style), spread over the temperament clusters, so a fighter's
// picture is drawn for its own style and its archetype picks one of three (the designer: "generating images for the combat skills
// PER combat style, i.e., (merc, combat style, gender), and several per so it is spread across archetypes").
// Every existing E-0450 look stays exactly as it is. A style keeps its E-0354 look (an E-0450 id where E-0450 registered it, else
// the per-style stock set, written null) and E-0450's fresh sling and hand-crossbow looks; fresh looks fill the clusters still empty.
// The new looks take E-0450's per-table body, clothing, bulge, heritage and face rules (build-table.ts), apportioned over the new rows.
// Writes: v6/tools/merc-looks/looks.json (new rows appended), style-mapping.json, and this folder's style-audit.json.
// Run from the repo root: v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGHT_STYLES, GENDERS, RACES, type BattleSkill } from '../../v5/src/engine/data/content';
import { ARCHETYPES } from '../../v5/src/engine/roster/archetypes';
import { ART_RACE } from '../../v5/src/engine/roster/body';
import { cuts, localMaterials } from '../E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/concept-seeds.mjs';
import { matchPersonas } from '../E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/persona-match';
import { CLUSTERS, POSE_KIT, STYLE_SEEDS } from './style-seeds.mjs';

const root = join(__dirname, '../..');
const experiments = join(root, 'experiments');
const legacy = join(experiments, readdirSync(experiments).find(name => name.startsWith('E-0354-'))!);
const tools = join(root, 'v6/tools/merc-looks');
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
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
for (const id of Object.keys(looks)) if (looks[id].styleLook) delete looks[id]; // rebuild: drop this builder's earlier rows
const lookStyles: Record<string, string> = json(join(root, 'v5/src/unitart/data/look-styles.json'));
const quotaTables = json(join(legacy, 'quotas-v4.json')).tables;
const styleMapping: Record<string, Record<string, Record<string, Record<string, string | null>>>> = {};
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
  type Slot = { skill: BattleSkill; style: string; key: string; entries: any[] };
  const slots: Slot[] = [];
  const fresh: any[] = [];

  for (const skill of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) {
    for (const style of FIGHT_STYLES[skill]) {
      if (SPECIAL.includes(style) && (style === 'Natural weapons') !== BEASTS.has(artRace)) continue;
      const key = styleKey(style, skill);
      const row = native.find(r => r.key === key);
      assert(row, `${table}/${key}`);
      // The E-0354 look: the E-0450 id that registered it, else the per-style stock set (null), described from its E-0354 row.
      const known = Object.entries(looks).filter(([id, x]) => id.startsWith(table + '/') && x.skill === skill && lookStyles[id] === style);
      const stock = known.find(([, x]) => x.legacyKey === `${table}/${key}`);
      const entries: any[] = [stock
        ? { id: stock[0], ...stock[1] }
        : { id: null, name: row.name, legacyFamily: row.archetype_family, sourcePersonality: row.personality, sourceTwist: row.twist,
            sourceTemperament: ARCHETYPES.find(a => a.name === row.archetype_family)?.temperament,
            preferredGroup: byTemperament[ARCHETYPES.find(a => a.name === row.archetype_family)?.temperament ?? ''] ?? 'Steady',
            face: specs[key]?.expression ?? '', action: specs[key]?.poses?.splash ?? '', kit: specs[key]?.gear ?? '' }];
      for (const [id, x] of known) if (!x.legacyKey) entries.push({ id, ...x });
      // Fill the clusters still empty, one fresh look each, until the style has three.
      const covered = new Set(entries.map(e => clusterOf(e.preferredGroup)));
      const open = by(Object.keys(CLUSTERS).filter(c => !covered.has(c)), c => `${table}/${key}/${c}`);
      const seeds = seedsFor(style, skill);
      assert.equal(seeds.length, 6, `${style}`);
      for (const cluster of open.slice(0, 3 - entries.length)) {
        const options = seeds.filter(s => clusterOf(s[0]) === cluster);
        const [group, title, silhouette, kit, action, palette, work, extra = {}] = options[hash(`${table}/${key}/${cluster}/seed`) % options.length];
        const n = entries.length + 1;
        const entry: any = {
          id: `${table}/${key}-${n}`, styleLook: true, style, styleKey: key, name: title, seedName: title, skill, race, gender,
          group, preferredGroup: group, slot: n, silhouette, kit, action, palette, face: faceExpression[group],
          work: { trade: work[0], a: work[1], b: work[2] }, poseKit: extra.pose ?? poseKitFor(style, skill),
          windup: extra.windup, attack: extra.attack, legacyKey: null, legacySource: null, completeV5Set: false,
          bulge: male ? 'none' : null, bodyHair: null, archetypeCount: 0,
        };
        entries.push(entry);
        fresh.push(entry);
      }
      assert.equal(entries.length, 3, `${table}/${key}`);
      assert.equal(new Set(entries.map(e => clusterOf(e.preferredGroup))).size >= 2, true, `${table}/${key}: clusters`);
      slots.push({ skill, style, key, entries });
    }
  }

  // Bodies: the table's E-0354 body quota over the new rows, no body twice within one style where the quota allows.
  const bodyPool = by(Object.entries(apportioned(quota.body, fresh.length)).flatMap(([b, n]) => Array<string>(n).fill(b)).map((b, i) => ({ b, i })),
    ({ i }) => `${table}/style-body/${i}`).map(r => r.b);
  for (const slot of slots) for (const e of slot.entries.filter(x => x.styleLook)) {
    const used = slot.entries.map(x => x.body).filter(Boolean);
    const i = bodyPool.findIndex(b => !used.includes(b));
    e.body = bodyPool.splice(i < 0 ? 0 : i, 1)[0];
  }
  // Large bulge: E-0450's shares (a third of the heavy men, the hunk share of large_hunk / 45), over the new rows.
  if (male) {
    const pick = (pred: (e: any) => boolean, goal: number) => by(fresh.filter(pred), e => `${e.id}/bulge`).slice(0, goal).forEach(e => { e.bulge = 'large'; });
    pick(e => maleBulgeBodies.has(e.body), Math.round(fresh.filter(e => maleBulgeBodies.has(e.body)).length / 3));
    pick(e => e.body === 'hunk', Math.round(fresh.length * (quota.bulge?.large_hunk ?? 0) / 45));
  }
  // Clothing families: the table's quota over the new rows, battle cuts first, no family twice within one style.
  const cutsLeft = apportioned(quota.clothing, fresh.length);
  for (const slot of slots) {
    const worn = new Set(slot.entries.map(e => e.clothingFamily).filter(Boolean));
    for (const e of slot.entries.filter(x => x.styleLook)) {
      const options = by(Object.keys(cutsLeft).filter(k => cutsLeft[k] > 0), k => `${e.id}/${k}`)
        .sort((a, b) => Number(worn.has(a)) - Number(worn.has(b)) || Number(battleFit.includes(b)) - Number(battleFit.includes(a)) || cutsLeft[b] - cutsLeft[a]);
      e.clothingFamily = options[0];
      assert(e.clothingFamily && cuts[e.clothingFamily], `${e.id}: clothing`);
      cutsLeft[e.clothingFamily]--;
      worn.add(e.clothingFamily);
    }
  }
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
      e.coverage = 'Smooth rounded fullness through the fitted fabric in the splash only. The hem and apron finish at the side of the hip. The breeches stay fully in place in all frames.';
    } else {
      e.clothes = `${cut}; ${trim}; ${e.silhouette}.`;
      e.coverage = male ? 'Full opaque lower coverage in every frame.'
        : 'The fitted bust layer stays opaque and whole. The lower layers stay whole at the hips. Hurt-frame tears belong on sleeves, loose outer layers or below the knee.';
    }
    if (BEASTS.has(artRace)) e.clothes = e.clothes.replace(/\.$/, '') + '; side-fastened back split keeps the tail visible.';
    if (heritage) e.name = `${initial(heritage)} ${e.name.toLowerCase()}`;
  });

  // Archetypes: every legal archetype to one of the style's three looks (E-0450's persona matcher, battle temperament groups).
  styleMapping[table] = {};
  for (const slot of slots) {
    const ranked = matchPersonas(legal, slot.entries, a => byTemperament[a.temperament]!);
    const aliases: Record<string, string | null> = {};
    legal.forEach((a, i) => {
      const chosen = slot.entries[ranked.picked[i]];
      aliases[a.name] = chosen.id;
      chosen.archetypeCount = (chosen.styleArchetypes ??= []).push(a.name);
    });
    assert(slot.entries.every(e => e.styleArchetypes?.length), `${table}/${slot.key}: an unused look`);
    ((styleMapping[table][slug(slot.skill)] ??= {})[slot.style] = aliases);
    for (const e of slot.entries.filter(x => x.styleLook)) {
      const { id, ...row } = e;
      looks[id] = { ...row, archetypes: e.styleArchetypes };
      delete looks[id].styleArchetypes;
    }
  }
  audit.fresh += fresh.length;
  audit.tables[table] = {
    styles: slots.length, fresh: fresh.length, bodies: count(fresh.map(e => e.body)), clothing: count(fresh.map(e => e.clothingFamily)),
    largeBulge: fresh.filter(e => e.bulge === 'large').length,
    perLook: slots.map(s => `${s.key}: ${s.entries.map(e => `${e.id ?? 'stock'}(${e.preferredGroup}, ${e.styleArchetypes.length})`).join(' / ')}`),
  };
}

writeFileSync(join(tools, 'looks.json'), JSON.stringify(looks, null, 2) + '\n');
// Compact form for the game bundle: the archetype names once; per style its three look IDs (null: the per-style stock set) and one
// digit per archetype naming its look ('-' where the archetype is not dealt to that gender).
const names = ARCHETYPES.map(a => a.name).sort();
const compact: Record<string, Record<string, Record<string, [(string | null)[], string]>>> = {};
for (const [table, skills] of Object.entries(styleMapping)) for (const [skill, styles] of Object.entries(skills)) for (const [style, aliases] of Object.entries(styles)) {
  const ids = [...new Set(Object.values(aliases))];
  ((compact[table] ??= {})[skill] ??= {})[style] = [ids, names.map(n => n in aliases ? String(ids.indexOf(aliases[n]!)) : '-').join('')];
}
writeFileSync(join(tools, 'style-mapping.json'), JSON.stringify({ archetypes: names, tables: compact }) + '\n');
writeFileSync(join(__dirname, 'style-audit.json'), JSON.stringify(audit, null, 2) + '\n');
console.log(JSON.stringify({ fresh: audit.fresh, tables: Object.keys(audit.tables).length }));
