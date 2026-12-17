import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { direction, distance, fitCost, mapDispositions, opposed } from './dispositions.mjs';
import { adaptOutfit, deriveAppearance, mountKeepsake, oldLifeLabel, restraintFor, usableIdea, varyOutfit } from './people.mjs';
import { roles, writePoses } from './poses.mjs';
import { work } from './work.mjs';
import { applyThrallSplashScene } from './splash-scenes.mjs';
import { stageNewLocations } from '../merc-looks/location-variety.mjs';
import { stageSplashDirections } from '../merc-looks/splash-variety.mjs';
import { stageGladiators } from './gladiator-locations.mjs';
import { applyCombatArena } from './combat-arena.mjs';

const home = dirname(fileURLToPath(import.meta.url));
const root = resolve(home, '../../..');
const experiments = join(root, 'experiments');
const directory = prefix => join(experiments, readdirSync(experiments).find(name => name.startsWith(prefix + '-')));
const legacy = directory('E-0359');
const experiment = directory('E-0497');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const ideas = read(join(root, 'v5/src/engine/data/pools/thrall-looks.json'));
const retainedStockPalettes = read(join(home, 'retained-stock-palettes.json'));
const legacyRevisions = read(join(legacy, 'redo-heavy.json'));
const stockRegistry = read(join(root, 'v5/src/web/unit-art.json')).v3;
const hash = value => createHash('sha256').update(value).digest().readUInt32BE();
const order = (options, salt, key = value => value) => [...options].sort((a, b) => hash(salt + '/' + key(a)) - hash(salt + '/' + key(b)));
const pick = (options, salt) => options[hash(salt) % options.length];
const round = value => Math.round(value * 10) / 10;
const digits = ['none', 'light', 'middle', 'heavy'];
const battle = ['Melee', 'Ranged', 'Magic', 'Spirit'];
const color = [
  ['oat linen', '#c9b795'], ['soot grey', '#464342'], ['weathered sackcloth', '#938063'],
  ['bone cloth', '#d9caae'], ['raw wool brown', '#6f5746'], ['dirt grey', '#77706a'],
  ['rust-stained linen', '#9d7056'], ['drab moss cloth', '#77734f'], ['faded clay', '#ac8d75'],
  ['washed charcoal', '#666164'], ['ashy beige', '#a39c92'],
];
const names = {
  northerner: 'Northern', westerner: 'Western', easterner: 'Eastern', southerner: 'Southern',
  wolfkin: 'Wolfkin', catkin: 'Catkin', elf: 'Elf', dragonkin: 'Dragonkin', orc: 'Orc',
};
const changed = {
  'wolfkin-man/magic': 't1', 'catkin-man/cooking': 't2', 'northerner-man/nature': 't6',
  'dragonkin-man/smithing': 'heavy3', 'easterner-woman/leadership': 'heavy3',
  'northerner-man/cooking': 'heavy3', 'westerner-man/magic': 'heavy3',
  'dragonkin-man/leadership': 't7', 'dragonkin-man/roguery': 't7', 'orc-woman/magic': 't7',
  'southerner-man/alchemy': 't7', 'southerner-man/artistry': 't7', 'westerner-man/artistry': 't7',
  'wolfkin-man/alchemy': 't7', 'wolfkin-woman/athletics': 't7',
};

function liveShares() {
  const text = readFileSync(join(root, 'v5/src/unitart/deal.ts'), 'utf8');
  const field = text.split('const RESTRAINT_SHARES:')[1].split('\n};')[0];
  const table = {};
  for (const match of field.matchAll(/(?:'([^']+)'|([A-Z][a-z]+)):\s*\[([\d, ]+)\]/g)) {
    const key = match[1] || match[2];
    const name = key === 'Dangerous' ? 'Violent' : key;
    table[name] = match[3].split(',').map(Number);
  }
  if (Object.keys(table).length !== 30 || Object.keys(table).some(name => !direction[name])) throw new Error('Disposition registry drifted');
  return Object.fromEntries(Object.entries(table).sort(([a], [b]) => a.localeCompare(b, 'en')));
}
const shares = liveShares();
const allows = (disposition, weight) => (shares[disposition]?.[digits.indexOf(weight)] ?? 0) > 0;
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
const line = text => text.trim().replace(/[.;\s]+$/, '');
const lower = text => text.charAt(0).toLowerCase() + text.slice(1);
const leadCount = Object.fromEntries(Object.keys(shares).map(name => [name, 0]));
const count = (array, key = value => value) => {
  const result = {};
  for (const value of array) {
    const k = key(value);
    result[k] = (result[k] ?? 0) + 1;
  }
  return result;
};
const maxCount = (array, key) => Math.max(...Object.values(count(array, key)));

function stockSources(raceGender, skill) {
  const folder = changed[`${raceGender}/${skill}`] ?? (legacyRevisions[`${raceGender}/${skill}`] ? 'heavy2' : 'full');
  const base = `raw/${folder}/${raceGender}__${skill}`;
  return {
    concept: `E-0359/table/${raceGender}.json#${skill}`,
    poses: `E-0359/specs/${raceGender}.json#${skill}`,
    nativeSplash: `E-0359/${base}-splash.png`,
    nativeSheet: `E-0359/${base}-sheet.png`,
  };
}

function stockWorkFamily(spec) {
  const pair = spec.sheet.work;
  const text = [pair.pose, pair.a, pair.b].join(' ').toLowerCase();
  const options = work[pair.trade] ?? [];
  const phrases = {
    Nature: [/hoe/, /seedling|sprout/, /water/, /sickle/, /prun/],
    Athletics: [/axe|split/, /pannier|crate/, /rope/, /dig|spade/, /sack/],
    Cooking: [/pot|stock|stew|stir/, /loaf|bread/, /pastr|stamp/, /pan|flip/, /dough|scraper/],
    Crafting: [/spoon|carv/, /plan|plank/, /twist|cord/, /mallet|handle/, /weav|basket/],
    Tailoring: [/sew|stitch/, /shear|cut/, /hoop|embroider/, /spindle|spin/, /wring|dye/],
    Mining: [/pick|ore vein/, /sift|sieve/, /chalk|mark/, /wedge|striker/, /scoop/],
    Artistry: [/drum/, /fiddle/, /paint|brush|bowl/, /pipe|flute/, /stamp|block/],
    Negotiation: [/scale|weigh/, /bead|abacus/, /seal|stamp/, /sample|ware/, /tally/],
    Leadership: [/clapper|clap/, /flag/, /slate|roster|ledger/, /bell/, /peg/],
    Intimidation: [/baton|staff/, /gong/, /rope|coil/, /click|count/, /tablet|marker/],
    Lore: [/ledger|book|page/, /seal|stamp/, /relic|dust/, /scroll/, /shard/],
    Smithing: [/hammer|anvil|rivet/, /tong/, /file|rasp/, /bellows/, /quench|bucket/],
    Roguery: [/pour|jug/, /card|shuffle/, /coin/, /pouch|stash/, /tray/],
    'Animal Handling': [/feed|fish/, /headstall|bridle|buckl/, /brush/, /lead|rope/, /hoof/],
    Doctor: [/bandage|roll/, /dose|flask|measure/, /poultice|grind/, /splint/, /suture/],
    Alchemy: [/mortar|grind/, /vial|pour/, /mix|stir/, /filter|strain/, /wax|cork/],
    Survival: [/herb|plant/, /snare|trap|loop/, /hide|scrap/, /peg|camp/, /map|route/],
  };
  const match = phrases[pair.trade]?.findIndex(pattern => pattern.test(text));
  return (match !== undefined && match >= 0 ? options[match]?.family : undefined) ?? 'archived trade motion';
}

function stockLook(group) {
  const { row, archived, raceGender, key, skillKey } = group;
  const sheet = archived.sheet;
  const weight = row.weight;
  let temperament = archived.temperament;
  if (!allows(temperament, weight)) {
    temperament = Object.keys(shares).filter(name => allows(name, weight))
      .sort((a, b) => distance(archived.temperament, a) - distance(archived.temperament, b))[0];
  }
  const signature = weight === 'heavy'
    ? (row.pieces?.[0] || '').replace(/^an? /, '') || 'retained heavy set'
    : weight === 'middle' ? 'collar and manacles' : weight === 'light' ? 'retained light set' : 'none';
  const id = key + '-1';
  // The reference table can revise palette proposals without recoloring retained art.
  const colors = retainedStockPalettes[id];
  if (!colors) throw new Error('Missing historical stock palette ' + id);
  const clothes = line(archived.clothes.replace(/;\s*(?:restraints:.*|no restraints)\s*$/i, ''));
  const legacyKey = key;
  const poses = {
    idle: sheet.idle, 'idle-b': `rolls the shoulders away from the first idle with the same planted feet and unchanged carry; ${sheet.idle}`,
    leisure: sheet.leisure, rest: `${sheet.rest.pose}; ${sheet.rest.a}`, 'rest-b': `${sheet.rest.pose}; ${sheet.rest.b}`,
    serious: sheet.serious, hurt: sheet.hurt, celebrate: sheet.victory,
    work: `${sheet.work.pose}; ${sheet.work.a}`, 'work-b': `${sheet.work.pose}; ${sheet.work.b}`,
    walk: sheet.walkA, 'walk-b': sheet.walkB, windup: sheet.windup, attack: sheet.attack,
  };
  if (roles.some(role => !poses[role])) throw new Error('Missing archived role ' + id);
  return {
    id, name: archived.name, race: row.race, gender: row.gender, skill: row.skill, slot: 1, origin: 'stock', legacyKey,
    sources: stockSources(raceGender, skillKey),
    temperament, concept: row.before, workTrade: sheet.work.trade,
    restraint: { weight, signature, worn: weight === 'none' ? '' : row.restraints },
    families: { build: row.body, outfit: row.rags_cut, work: stockWorkFamily(archived), attack: 'stock archive' },
    spec: {
      name: archived.name, race: row.race, gender: row.gender, skill: row.skill,
      furry: row.furry === 'scales' ? 'scales' : archived.furry, body: archived.body, face: archived.face,
      details: archived.details, clothes, gear: archived.gear, colors,
      persona: archived.persona, personality: archived.personality, expression: archived.expression, height_cm: archived.height_cm,
      ...(archived.posture ? { posture: archived.posture } : {}), faces: archived.faces,
      _sheet: { body: row.body, bulge: row.bulge === 'large' ? 'large' : 'none', body_hair: row.body_hair ?? 'no', look_family: row.archetype_family },
      _kit: [archived.gear],
    },
    splash: archived.splash,
    poses,
  };
}

function dealWeights(groups) {
  const trial = 'wolfkin-man/thrall-cooking';
  for (const group of groups) {
    const first = group.row.weight;
    group.weights = group.keepStock ? [first, ...digits.slice(0, 3).filter(weight => first !== weight)] : digits.slice(0, 3);
    if (group.key === trial) group.weights.push('heavy', 'heavy');
  }
  for (const group of groups) {
    if (group.keepStock && group.row.weight === 'middle' && !group.weights.includes('heavy') &&
      (fitCost('Violent', group.archived.temperament) > 25 || fitCost('Menacing', group.archived.temperament) > 25)) {
      group.weights.push('middle');
    }
  }
  for (const gender of ['man', 'woman']) {
    const rows = groups.filter(group => group.row.gender === gender);
    const target = Math.round(rows.length * 5 * (gender === 'man' ? 0.2 : 0.12));
    let need = target - rows.reduce((all, group) => all + group.weights.filter(weight => weight === 'heavy').length, 0);
    const candidates = order(rows.filter(group => group.weights.length < 5 && !group.weights.includes('heavy')), gender + '/heavy', group => group.key);
    for (const group of candidates) {
      if (need-- <= 0) break;
      group.weights.push('heavy');
    }
  }
  const weights = groups.flatMap(group => group.weights);
  const targets = { none: 547, light: 602, middle: 439 };
  const current = count(weights);
  for (const group of order(groups, 'restraint-extras', group => group.key)) {
    while (group.weights.length < 5) {
      const choices = order(digits.slice(0, 3), group.key + group.weights.length)
        .sort((a, b) => targets[b] - current[b] - (targets[a] - current[a]));
      group.weights.push(choices[0]);
      current[choices[0]]++;
    }
  }
}

function dealLeads(group, stock) {
  const eligible = group.weights.map((weight, slot) => order(Object.keys(shares).filter(name => allows(name, weight)),
    group.key + '/lead/' + slot));
  const wolfTrial = group.key === 'wolfkin-man/thrall-cooking';
  const dragonTrial = group.key === 'dragonkin-woman/thrall-magic';
  if (wolfTrial) return [stock.temperament, 'Cheerful survivor', 'Cold', 'Menacing', 'Violent'];
  if (dragonTrial) {
    const visited = new Set([stock.temperament]);
    return group.weights.map((weight, slot) => {
      if (!slot) return stock.temperament;
      const tryFirst = { none: ['Longing', 'Cheerful survivor'], light: ['Shy', 'Perfectly trained'], middle: ['Violent', 'Menacing'], heavy: ['Violent', 'Defiant'] };
      const choice = tryFirst[weight].find(name => !visited.has(name)) ?? eligible[slot].find(name => !visited.has(name));
      visited.add(choice);
      return choice;
    });
  }
  const picks = stock ? [stock.temperament] : [];
  const names = Object.keys(shares);
  const threats = new Set(['Menacing', 'Violent', 'Defiant', 'Resentful', 'Gagged defiant']);
  const hasThreat = options => options.some((lead, slot) => threats.has(lead) && ['middle', 'heavy'].includes(group.weights[slot]));
  const coverage = options => {
    const shortfall = options.length === 5 && !hasThreat(options) ? 400 : 0;
    const fit = names.reduce((sum, name) => {
      const compatible = options.map((lead, slot) => allows(name, group.weights[slot]) ? fitCost(name, lead) : 180);
      return sum + Math.min(180, ...compatible);
    }, 0);
    const distinguish = options.length === 5 ? ['Menacing', 'Violent'].map(name => options.map((lead, slot) =>
      allows(name, group.weights[slot]) ? fitCost(name, lead) : 180)) : null;
    const same = distinguish && distinguish[0].indexOf(Math.min(...distinguish[0])) === distinguish[1].indexOf(Math.min(...distinguish[1]));
    return fit + shortfall + (same ? 14 : 0);
  };
  const novelty = (name, slot) => 0.18 * leadCount[name] + hash(`${group.key}/lead/${slot}/${name}`) % 500 / 100;
  for (let slot = picks.length; slot < group.weights.length; slot++) {
    const best = eligible[slot].filter(name => !picks.includes(name))
      .map(name => [name, coverage([...picks, name]) + novelty(name, slot)]).sort((a, b) => a[1] - b[1])[0];
    picks.push(best[0]);
  }
  for (let pass = 0; pass < 3; pass++) {
    const editable = stock ? [1, 2, 3, 4] : [0, 1, 2, 3, 4];
    for (const slot of order(editable, group.key + '/joint/' + pass)) {
      const best = eligible[slot].filter(name => !picks.some((lead, index) => lead === name && index !== slot))
        .map(name => {
          const candidate = [...picks];
          candidate[slot] = name;
          return [name, coverage(candidate) + novelty(name, slot)];
        }).sort((a, b) => a[1] - b[1])[0];
      picks[slot] = best[0];
    }
  }
  return picks;
}

const previousLives = {
  Nature: /farm|field|grove|orchard|gard|pastur|mill|herb|reed|vine/,
  Athletics: /hauler|timber|porter|pit|brawl|loader|sport|wrestl|labour|labor/,
  Cooking: /cook|bake|inn|tavern|brew|spice|fisher|salt|dairy|mill/,
  Crafting: /carv|join|maker|craft|wood|cooper|weav|artisan|wright/,
  Tailoring: /tailor|cloth|weav|sew|dye|spinner|embroider|saddle|weft/,
  Mining: /mine|ore|stone|quarry|delver|cave|dig|forge/,
  Artistry: /play|drum|song|poet|minstrel|dance|art|perform|fiddle|flute/,
  Negotiation: /merch|trad|vendor|market|scribe|bank|broker|inn|factor/,
  Leadership: /lead|captain|prince|princess|officer|master|warden|chief|commander/,
  Intimidation: /guard|watch|soldier|raider|gaol|jail|drill|brawl|champion/,
  Lore: /scribe|scholar|reader|monk|priest|keeper|librar|archiv/,
  Smithing: /forge|smith|metal|ferrier|armour|iron|copper|weapon/,
  Roguery: /smuggl|thief|rogue|gambler|tavern|trick|card|pickpock/,
  'Animal Handling': /herd|heron|horse|hound|dog|falcon|tamer|beast|stable|keeper|shepherd/,
  Doctor: /doctor|heal|herb|shaman|sage|apothecar|physic|midwife/,
  Alchemy: /alchem|brew|apothecar|poison|distill|scent|extract|dyer/,
  Survival: /trail|scout|hunter|hunt|forag|guide|ranger|mountain|fisher|trap/,
};

function chooseIdea(group, entry, state, slot, usedFits) {
  const previous = previousLives[entry.trade];
  const key = group.key + '-' + slot;
  const possible = state.ideas.filter(({ index }) => !state.usedIdeas.has(index));
  if (!possible.length) throw new Error('Out of suitable people for ' + group.raceGender);
  const ranked = order(possible, key + '/ideas', record => record.index).map((record, rank) => {
    const label = normalize(oldLifeLabel(record.idea));
    const adapted = adaptOutfit(record.idea, group.row.gender, group.row.race, pick, key);
    const fit = usedFits.filter(existing => existing === adapted.fit).length;
    const reusedKeepsake = state.usedKeepsakes.has(normalize(record.idea.keepsake));
    return { ...record, ...adapted, reusedKeepsake, score: (previous?.test(label) ? 20 : 0)
      - fit * 175 - (reusedKeepsake ? 90 : 0) - (state.usedLabels.has(label) ? 400 : 0) - rank / 5 };
  }).sort((a, b) => b.score - a.score)[0];
  state.usedIdeas.add(ranked.index);
  state.usedLabels.add(normalize(oldLifeLabel(ranked.idea)));
  state.usedKeepsakes.add(normalize(ranked.idea.keepsake));
  return varyOutfit(ranked, usedFits, group.row.race, pick, key);
}

function selectWork(group, created, slot, state) {
  let options;
  if (group.key === 'wolfkin-man/thrall-cooking') options = [work.Cooking[[1, 2, 3, 4][slot - 2]]];
  else if (group.key === 'dragonkin-woman/thrall-magic') {
    options = [work.Alchemy[3], work.Lore[1], work.Artistry[3], work.Survival[4]].slice(slot - 2, slot - 1);
  } else if (battle.includes(group.row.skill)) {
    options = Object.values(work).flat().filter(entry => !created.some(look => look.workTrade === entry.trade));
    if (group.row.skill === 'Ranged') options = options.filter(entry => ['hand', 'pinch', 'soft'].includes(entry.kind));
  } else {
    options = work[group.row.skill].filter(entry => !created.some(look => look.families.work === entry.family));
  }
  return order(options, group.key + slot + '/work', entry => entry.title)
    .sort((a, b) => (state.workCounts[a.title] ?? 0) - (state.workCounts[b.title] ?? 0))[0];
}

const thrownMaterials = {
  Nature: 'a small seed pod', Athletics: 'a knotted scrap of cloth', Cooking: 'a small wrapped flour packet',
  Crafting: 'a short rounded dowel', Tailoring: 'a rolled cloth offcut', Mining: 'a small round piece of tailing stone',
  Artistry: 'a thick wooden practice token', Negotiation: 'a little wooden trade token',
  Leadership: 'a short tally peg', Intimidation: 'a small painted warning peg', Lore: 'a rounded clay counter',
  Smithing: 'a small round iron blank', Roguery: 'a broad wooden tavern token', 'Animal Handling': 'a seed cake',
  Doctor: 'a small rolled cloth pad', Alchemy: 'a folded paper reagent packet', Survival: 'a round trail pebble',
};

function createLook(group, slot, weight, created, state, ordinals, lead) {
  const { row, key } = group;
  const id = key + '-' + slot;
  const workEntry = selectWork(group, created, slot, state);
  if (!workEntry) throw new Error(id + ': no distinct work');
  const entry = { ...workEntry, combat: row.skill, throwPiece: row.skill === 'Ranged' ? thrownMaterials[workEntry.trade] : '' };
  state.workCounts[entry.title] = (state.workCounts[entry.title] ?? 0) + 1;
  const source = chooseIdea(group, entry, state, slot, created.map(look => look.families.outfit));
  const usedBuilds = count(created, look => look.families.build);
  const raceCompatible = state.rows.filter(body => row.gender !== 'man' || row.race !== 'catkin' || body.furry === 'furry');
  const bones = order(raceCompatible, id + '/body', body => body.key)
    .sort((a, b) => (usedBuilds[a.body] ?? 0) - (usedBuilds[b.body] ?? 0)
      || (state.bodies[a.body] ?? 0) / state.bodyShares[a.body] - (state.bodies[b.body] ?? 0) / state.bodyShares[b.body])[0];
  state.bodies[bones.body] = (state.bodies[bones.body] ?? 0) + 1;
  let appearance;
  for (let retry = 0; retry < 100; retry++) {
    appearance = deriveAppearance(bones, state.specs[bones.key], pick, id + '/identity/' + retry);
    if (!state.faces.has(appearance.face) && !created.some(look => look.families.hair === appearance.hair)) break;
  }
  if (state.faces.has(appearance.face)) throw new Error(id + ' repeats a face');
  state.faces.add(appearance.face);
  leadCount[lead]++;
  const voice = direction[lead];
  if (weight === 'heavy') {
    ordinals.heavy++;
    if (row.gender === 'woman') ordinals.heavyWomen++;
  }
  const restraint = restraintFor(weight, row.gender, entry, pick, id, ordinals, created.map(look => look.restraint.signature));
  const select = (role, options) => {
    const prior = new Set(created.map(look => look.families[role]));
    const sorted = order(options, id + '/' + role, option => option[0]);
    return sorted.find(option => !prior.has(option[0])) ?? sorted[0];
  };
  const before = oldLifeLabel(source.idea);
  const name = names[row.race] + ' ' + lower(entry.title) + ' · ' + before;
  const concept = `Once ${before}, now ${entry.family} in the hold; ${voice.description}.`;
  const height = bones.height_cm;
  const details = mountKeepsake(source.idea.keepsake);
  const { splash, poses, families } = writePoses(entry, restraint, row.skill, select, voice);
  const bodyHair = bones.body_hair ?? 'no';
  const spec = {
    name, race: row.race, gender: row.gender, skill: row.skill, furry: appearance.furry,
    body: appearance.body, face: appearance.face, details, clothes: source.clothes,
    gear: entry.throwPiece ? `${entry.gear} and ${entry.throwPiece} in a cloth belt pocket` : entry.gear,
    colors: order(color, id + '/fabric', pair => pair[0]).slice(0, 3),
    persona: voice.description, personality: voice.description + '; ' + concept, expression: voice.expression,
    height_cm: height, faces: voice.faces,
    _sheet: { body: bones.body, bulge: 'none', body_hair: bodyHair, look_family: before },
    _kit: [entry.gear],
  };
  return {
    id, name, race: row.race, gender: row.gender, skill: row.skill, slot,
    origin: 'new', legacyKey: null, concept, temperament: lead, restraint,
    sources: { idea: `v5/src/engine/data/pools/thrall-looks.json#${group.raceGender}/${source.index}`,
      complexion: `E-0359/specs/${group.raceGender}.json#${bones.key}`, work: entry.family },
    workTrade: entry.trade,
    families: { ...families, build: appearance.build, outfit: source.fit, hair: appearance.hair,
      complexion: appearance.complexion, heritage: appearance.heritage, before },
    spec, splash, poses,
  };
}

// D-0838 and D-0870. Deal a covered silhouette only where the existing
// garment and splash keep the cloth front visible. The shared sheet renderer
// omits the phrase from sprites just as it does for the merc catalog.
function dealTableBulge(groups) {
  const lowerCloth = /\b(trousers|breeches|pants|shorts)(?=,|$)/i;
  const hidden = /\b(?:squat|kneels?|crouch|sits?|bent knee|leans forward into|across (?:the )?(?:hips|waist)|front of (?:the )?hips)\b/i;
  const eligible = look => look.origin === 'new' && lowerCloth.test(look.spec.clothes) && !hidden.test(look.splash);
  const heavyBuild = look => ['bara', 'musclegut', 'bear'].includes(look.spec._sheet.body);
  const catalogPhrase = 'whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape';
  for (const race of Object.keys(names)) {
    const men = groups.filter(group => group.row.race === race && group.row.gender === 'man').flatMap(group => group.looks);
    for (const [include, target] of [
      [heavyBuild, Math.round(men.filter(heavyBuild).length / 3)],
      [look => look.spec._sheet.body === 'hunk', Math.round(men.length / 21)],
    ]) {
      const current = men.filter(look => include(look) && look.spec._sheet.bulge === 'large').length;
      const candidates = order(men.filter(look => include(look) && eligible(look)), 'covered-build/' + race, look => look.id);
      for (const look of candidates.slice(0, Math.max(0, target - current))) {
        look.spec.clothes = look.spec.clothes.replace(/([\w -]+) (trousers|breeches|pants|shorts)(?=,|$)/i,
          (_, cut, garment) => `${cut.replace(/\b(?:loose|roomy|baggy)\b/gi, 'snug')} ${garment} ${catalogPhrase}`);
        look.spec._sheet.bulge = 'large';
        look.splash += '; the opaque fitted lower garment stays fully visible, with the tool clear of its front';
      }
    }
  }
}

// D-1267. Deal wording after the look and restraint choices are complete.
function varyCollarWording(groups) {
  const lowFit = ' hanging low on the collarbones with clear space at the throat';
  let useLoose = false;
  for (const group of groups) {
    for (const look of group.looks) {
      if (look.origin !== 'new' || !look.restraint.worn.includes(lowFit)) continue;
      const placement = useLoose ? ' low on the collarbones with space at the throat'
        : ' resting on the collarbones with space at the throat';
      const worn = look.restraint.worn.replace(lowFit, placement);
      look.restraint.worn = useLoose ? worn.replace(/^a (plain )?/, (_, plain = '') => `a ${plain}loose `) : worn;
      useLoose = !useLoose;
    }
  }
}

function build() {
  const groups = [];
  const tables = {};
  for (const file of readdirSync(join(legacy, 'table')).filter(file => file.endsWith('.json')).sort()) {
    const raceGender = file.slice(0, -5);
    const rows = read(join(legacy, 'table', file));
    const specs = read(join(legacy, 'specs', file));
    tables[raceGender] = { rows, specs, usedIdeas: new Set(), usedKeepsakes: new Set(), usedLabels: new Set(),
      faces: new Set(Object.values(specs).map(spec => spec.face)), bodies: {}, bodyShares: count(rows, row => row.body),
      workCounts: {}, ideas: ideas[raceGender].map((idea, index) => ({ idea, index })).filter(({ idea }) => usableIdea(idea)) };
    for (const row of rows) {
      const key = raceGender + '/thrall-' + row.key;
      if (!(key in stockRegistry)) throw new Error('Missing stock art key ' + key);
      const archived = specs[row.key];
      const keepStock = !(row.race === 'catkin' && row.gender === 'man' && !archived.furry);
      groups.push({ raceGender, row, key, skillKey: row.key, archived, keepStock, looks: [], dispositions: {} });
    }
  }
  if (groups.length !== 378) throw new Error('Unexpected group count ' + groups.length);
  dealWeights(groups);
  const ordinals = { heavy: 0, heavyWomen: 0 };
  for (const group of order(groups, 'write-order', group => group.key)) {
    const stock = group.keepStock ? stockLook(group) : null;
    if (stock) {
      group.looks.push(stock);
      leadCount[stock.temperament]++;
    }
    const leads = dealLeads(group, stock);
    group.weights.forEach((weight, index) => {
      if (!stock || index !== 0) group.looks.push(createLook(group, index + 1, weight, group.looks, tables[group.raceGender], ordinals, leads[index]));
    });
  }
  varyCollarWording(groups);
  dealTableBulge(groups);
  const restraintAssignments = mapDispositions(groups, shares);
  for (const group of groups) applyThrallSplashScene(group.looks);
  const looks = Object.fromEntries(groups.flatMap(group => group.looks.map(look => [look.id, look])));
  const mapping = {
    dispositions: Object.keys(shares), aliases: { Dangerous: 'Violent' },
    groups: Object.fromEntries(groups.map(group => [group.key, { looks: group.looks.map(look => look.id), dispositions: group.dispositions }])),
  };
  const varieties = audit(groups, looks, mapping, restraintAssignments, tables);
  // Apply the versioned arena art after the original authorship and disposition audit.
  for (const look of Object.values(looks)) applyCombatArena(look);
  // E-0550 selects specific undrawn looks after the arena wardrobe and setting are final.
  const designs = new Set();
  for (const file of ['dark-arena.json', 'dark-work.json']) {
    for (const [id, { motif, vignette }] of Object.entries(read(join(home, file)))) {
      const look = looks[id];
      if (look?.origin !== 'new' || designs.has(id) || !motif?.trim() || !vignette?.trim()) {
        throw new Error('Invalid dark fantasy design ' + id);
      }
      designs.add(id);
      look.spec.clothes += ', ' + motif;
      look.vignette = vignette;
    }
  }
  stageGladiators(looks);
  // Approved live sets extend the audited five; rebuilding never redraws or replaces their source specs.
  const previous = read(join(home, 'looks.json'));
  stageNewLocations(looks, previous);
  // Preserve exactly the nine E-0554 compositions prepared before the E-0213 review.
  for (const [id, scene] of Object.entries(read(join(home, 'retained-splashes.json')))) Object.assign(looks[id], scene);
  stageSplashDirections(looks, previous, read(join(home, 'splash-directions.json')));
  const approved = Object.entries(previous).filter(([, look]) => look.designerApproved);
  for (const [id, look] of approved) {
    const key = id.replace(/-\d+$/, ''), group = mapping.groups[key];
    if (!group || looks[id] || look.id !== id || look.slot !== group.looks.length + 1) throw new Error('Invalid approved look ' + id);
    if (!look.approvedDispositions?.length) throw new Error('Missing approved dispositions ' + id);
    for (const name of look.approvedDispositions) {
      if (!Object.hasOwn(group.dispositions, name) || !allows(name, look.restraint.weight)) throw new Error('Invalid approved disposition ' + id + ': ' + name);
      group.dispositions[name] = id;
    }
    looks[id] = look;
    group.looks.push(id);
  }
  if (approved.length) varieties.approvedAdditions = approved.map(([id, look]) => ({ id, dispositions: look.approvedDispositions }));
  return { looks, mapping, varieties };
}

function audit(groups, looks, mapping, restraintAssignments, tables) {
  const all = Object.values(looks);
  const fresh = all.filter(look => look.origin === 'new');
  const audits = {};
  const exactFaces = new Set(fresh.map(look => look.spec.face));
  if (exactFaces.size !== fresh.length) throw new Error('Fresh faces repeat');
  let assignments = 0;
  let farthest = 0;
  let stockSourcesPresent = 0;
  const partitions = new Set();
  const questionable = [];
  const opposedFaces = [];
  for (const group of groups) {
    const selected = mapping.groups[group.key];
    if (group.looks.length !== 5 || new Set(selected.looks).size !== 5) throw new Error('Wrong looks per group ' + group.key);
    if (Object.keys(selected.dispositions).length !== 30) throw new Error('Wrong mapping length ' + group.key);
    for (const [name, id] of Object.entries(selected.dispositions)) {
      if (!selected.looks.includes(id) || !allows(name, looks[id].restraint.weight)) throw new Error('Ineligible assignment ' + group.key + ': ' + name);
      const gap = distance(name, looks[id].temperament);
      if (gap > farthest) farthest = gap;
      if (gap >= 25) questionable.push([group.key, name, looks[id].temperament, round(gap)]);
      if (opposed(name, looks[id].temperament)) opposedFaces.push([group.key, name, looks[id].temperament, round(gap)]);
      assignments++;
    }
    if (new Set(Object.values(selected.dispositions)).size !== 5) throw new Error('Unused look ' + group.key);
    partitions.add(group.looks.map(look => Object.keys(selected.dispositions).filter(name => selected.dispositions[name] === look.id).sort().join('/')).sort().join(':'));
    if (new Set(group.looks.map(look => look.families.work)).size !== 5) throw new Error('Repeated job motion ' + group.key);
    const drafted = group.looks.filter(look => look.origin === 'new');
    for (const role of ['idle', 'rest', 'leisure', 'serious', 'celebrate', 'hurt', 'walk', 'attack']) {
      if (new Set(drafted.map(look => look.families[role])).size !== drafted.length) throw new Error('Repeated role family ' + group.key + ': ' + role);
    }
    const archive = stockSources(group.raceGender, group.skillKey);
    if (['nativeSplash', 'nativeSheet'].every(field => existsSync(join(legacy, archive[field].replace(/^E-0359\//, ''))))) stockSourcesPresent++;
  }
  for (const look of fresh) {
    if (look.spec.furry !== (look.gender === 'man' && look.race === 'dragonkin' ? 'scales'
      : look.gender === 'man' && ['wolfkin', 'catkin'].includes(look.race))) throw new Error('Phenotype drift ' + look.id);
    if (roles.some(role => !look.poses[role] || look.poses[role].length < 20)) throw new Error('Missing full pose ' + look.id);
    for (const [a, b] of [['idle', 'idle-b'], ['rest', 'rest-b'], ['work', 'work-b'], ['walk', 'walk-b'], ['windup', 'attack']]) {
      if (look.poses[a] === look.poses[b]) throw new Error('Repeated endpoint ' + look.id + ' ' + a);
    }
  }
  const changedComplexions = fresh.filter(look => {
    const [, raceGender, sourceSkill] = look.sources.complexion.match(/\/([^/]+)\.json#(.+)$/);
    const source = tables[raceGender].specs[sourceSkill];
    return !source.face.includes(look.families.complexion) && !source.body.includes(look.families.complexion);
  }).map(look => ({ id: look.id, source: look.sources.complexion, color: look.families.complexion }));
  for (const raceGender of Object.keys(ideas)) {
    const pool = fresh.filter(look => look.id.startsWith(raceGender + '/'));
    audits[raceGender] = {
      identities: new Set(pool.map(look => look.sources.idea)).size,
      faces: new Set(pool.map(look => look.spec.face)).size,
      hairOutlines: new Set(pool.map(look => look.families.hair)).size,
      builds: count(pool, look => look.families.build),
      outfitCuts: count(pool, look => look.families.outfit),
      wardrobePhrases: new Set(pool.map(look => look.spec.clothes)).size,
      workFamilies: new Set(pool.map(look => look.families.work)).size,
    };
  }
  const deviations = Object.fromEntries(Object.entries(restraintAssignments).filter(([, item]) => item.target.some((target, i) => target !== item.actual[i])));
  return {
    groups: groups.length, looks: all.length, fresh: fresh.length, stock: all.length - fresh.length, assignments,
    eligibleAssignments: assignments, usedLooks: all.length, stockNativePairsPresent: stockSourcesPresent,
    uniqueDispositionPartitions: partitions.size,
    exactSourceComplexionClauses: fresh.length - changedComplexions.length, complexionFallbacks: changedComplexions,
    preservedFallbackOnly: groups.filter(group => !group.keepStock).map(group => ({
      legacyKey: group.key, reason: 'The archived male Catfolk look is human-skinned. The shared catalog uses furry men.',
      sources: stockSources(group.raceGender, group.skillKey),
    })),
    authoredRestraints: count(all, look => look.restraint.weight),
    authoredByGender: Object.fromEntries(['man', 'woman'].map(gender => [gender, count(all.filter(look => look.gender === gender), look => look.restraint.weight)])),
    authoredBulgeByBody: count(all.filter(look => look.spec._sheet.bulge === 'large'), look => look.spec._sheet.body),
    authoredHeavyMenByBody: count(all.filter(look => ['bara', 'musclegut', 'bear'].includes(look.spec._sheet.body)), look => look.spec._sheet.body),
    heavySignaturesFresh: count(fresh.filter(look => look.restraint.weight === 'heavy'), look => look.restraint.signature),
    heavyAnkleFetters: fresh.filter(look => look.restraint.weight === 'heavy' && look.restraint.ankles).length,
    heavyIronBalls: fresh.filter(look => look.restraint.ball).length,
    restraintAssignments, assignmentDeviations: deviations, maximumFitDistance: round(farthest),
    distantAssignmentCount: questionable.length, distantAssignments: questionable.sort((a, b) => b[3] - a[3]).slice(0, 60),
    opposedAssignmentCount: opposedFaces.length, opposedAssignments: opposedFaces.slice(0, 60),
    menacingAndViolentShareLook: groups.filter(group => group.dispositions.Menacing === group.dispositions.Violent).length,
    maximumSameNewFamilyByGroup: Object.fromEntries(['build', 'outfit', 'work', 'idle', 'rest', 'walk', 'attack'].map(role => [
      role, Math.max(...groups.map(group => maxCount(group.looks.slice(1), look => look.families[role]))),
    ])),
    raceGenderTables: audits,
  };
}

function write(path, content) {
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== content) throw new Error('Rebuild differs: ' + path);
  } else writeFileSync(path, content);
}

const { looks, mapping, varieties } = build();
const lookData = '{\n' + Object.entries(looks).map(([id, look]) => '  ' + JSON.stringify(id) + ': ' + JSON.stringify(look)).join(',\n') + '\n}\n';
if (Buffer.byteLength(lookData) >= 10_000_000) throw new Error('Look catalog exceeds the checked 10 MB limit');
write(join(home, 'looks.json'), lookData);
write(join(home, 'mapping.json'), JSON.stringify(mapping, null, 2) + '\n');
write(join(experiment, 'catalog-audit.json'), JSON.stringify(varieties, null, 2) + '\n');
console.log(`${varieties.groups} groups, ${varieties.looks} looks (${varieties.fresh} fresh), ${varieties.assignments} assigned dispositions.`);
console.log(`Retained native stock pairs present: ${varieties.stockNativePairsPresent}. Authored restraint counts: ${JSON.stringify(varieties.authoredRestraints)}.`);
console.log(`Distant disposition reads: ${varieties.distantAssignmentCount}. Restraint quota rows with deviations: ${Object.keys(varieties.assignmentDeviations).length}.`);
