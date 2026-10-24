// E-0013 B: deals one quest's inputs and renders the two writer prompts (card at board time, run at departure).
//   node deal.mjs <seed> [arm]   prints the rendered prompts. Arms (who picks the route's content):
//     E  engine picks check skills and foes; the AI only writes
//     A  the AI picks each check's skill (from every checkable skill) and each fight's foes (from the family roster), then writes
//     C  the engine offers 3 skills per check, the AI picks one; the engine picks foes; the AI writes
import fs from 'node:fs';
const KW = JSON.parse(fs.readFileSync(new URL('./keywords-v3.json', import.meta.url)));  // v3 atom pools (v3-final src/ai/keywords.ts)

const FAM = {
  Undead:     { places: ['chapel', 'barrow', 'battlefield', 'crypt', 'village', 'graveyard'], foes: ['Skeleton', 'Ghoul', 'Bone Archer', 'Grave Hound', 'Wraith'], boss: 'Barrow King' },
  Beasts:     { places: ['forest', 'mill', 'farm', 'swamp', 'lodge', 'orchard'], foes: ['Wolf', 'Boar', 'Giant Spider', 'Bear', 'Crow Swarm'], boss: 'Old One-Eye' },
  Bandits:    { places: ['road', 'ford', 'fort', 'market', 'pass', 'harbor'], foes: ['Cutthroat', 'Crossbowman', 'Brute', 'Lookout', 'Hedge Mage'], boss: 'Red Maggie' },
  Cult:       { places: ['cellar', 'monastery', 'island', 'quarry', 'manor', 'well'], foes: ['Acolyte', 'Zealot', 'Flagellant', 'Cult Priest', 'Bound Thrall'], boss: 'The Voice Below' },
  Constructs: { places: ['tower', 'mine', 'vault', 'foundry', 'workshop', 'dam'], foes: ['Brass Sentry', 'Stone Golem', 'Spark Drone', 'Iron Hound', 'Gear Spider'], boss: 'The Foreman' },
};
// every skill a check node can name (D-0083 check skills + D-0100 checkable battle skills)
export const SKILLS = ['Athletics', 'Survival', 'Perception', 'Thievery', 'Streetwise', 'Persuasion', 'Intimidation', 'Lore', 'Smithing', 'Engineering', 'Cooking',
  'Stealth', 'Doctor', 'Alchemy', 'Leadership', 'Animal Companion', 'Warfare', 'Performance', 'Carousing', 'Fire Magic', 'Frost Magic', 'Lightning Magic', 'Holy Magic', 'Dark Magic'];
const hash = (...xs) => { let h = 2166136261; for (const x of String(xs.join('|'))) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };  // side draws that don't shift the main stream
// where each place sits, and where each check skill can come up (place-weighted skills; 'any' fits everywhere)
const PLACE_TAGS = { chapel: 'holy', barrow: 'grave wild', battlefield: 'wild grave', crypt: 'grave under', village: 'town', graveyard: 'grave holy', forest: 'wild', mill: 'farm building', farm: 'farm wild',
  swamp: 'wild water', lodge: 'wild building', orchard: 'farm wild', road: 'wild town', ford: 'water wild', fort: 'building war', market: 'town', pass: 'wild', harbor: 'town water', cellar: 'under building',
  monastery: 'holy building', island: 'water wild', quarry: 'under wild', manor: 'building town', well: 'under town', tower: 'building', mine: 'under', vault: 'under building', foundry: 'building', workshop: 'building town', dam: 'water building' };
const SKILL_WHERE = { Athletics: 'any', Perception: 'any', Thievery: 'any', Stealth: 'any', Lore: 'any', Leadership: 'any', Intimidation: 'any', Doctor: 'any', Alchemy: 'any',
  'Fire Magic': 'any', 'Frost Magic': 'any', 'Lightning Magic': 'any', 'Holy Magic': 'holy grave any', 'Dark Magic': 'grave under any', Cooking: 'any',
  Survival: 'wild water farm', 'Animal Companion': 'farm wild', Streetwise: 'town', Persuasion: 'town building holy', Carousing: 'town', Performance: 'town holy',
  Warfare: 'war building', Smithing: 'building under war', Engineering: 'building under water' };
const skillsAt = place => SKILLS.filter(k => SKILL_WHERE[k].split(' ').some(t => t === 'any' || PLACE_TAGS[place].split(' ').includes(t)));
// a goal kind per quest, so hook orders vary (dealt, never asked for in prompt text)
const GOALS = ['clear', 'rescue', 'retrieve', 'hunt', 'destroy', 'stop'];
const PASS = ['gold', 'the next fight starts with a buff', 'reveals the next node'];
const FAIL = ['the merc loses HP', 'the merc gains stress', 'the next fight is harder'];
const NAMES = ['Brann', 'Hulda', 'Oswin', 'Mira', 'Tavi', 'Kesh', 'Ysolde', 'Grum', 'Lio', 'Dagna'];
const SHAPES = { 1: ['fight', 'check', 'fight'], 2: ['fight', 'check', 'fight'], 3: ['fight', 'check', 'fight', 'hidden', 'room'], 4: ['fight', 'check', 'fight', 'hidden', 'fight', 'room', 'boss'] };

const CARD_EX = {
  Undead: '{"title":"The Drowned Chapel","emoji":"🏚","hook":"The chapel bells ring every night. Make them stop!","image":"flooded chapel at night, skeletons rising between the pews, cold blue light"}',
  Beasts: '{"title":"Wolves at Millbrook","emoji":"🐺","hook":"Wolves took three sheep this week. Hunt them down!","image":"snowy pasture at dusk, wolf tracks to a dark treeline, a farmer with a lantern"}',
  Bandits: '{"title":"The Toll Road","emoji":"🪙","hook":"Bandits rob every cart on the toll road. Clear them out!","image":"muddy road through pines, an overturned cart, masked men behind it, grey morning"}',
};
const RUN_EX = `{"start":"The squad wades into the chapel...","nodes":[{"node":1,"emoji":"💀","line":"Skeletons rise from the water!"},{"node":2,"emoji":"🌊","line":"The nave is flooded. Someone has to swim across.","pass":"{merc} swims across and ties off a rope.","fail":"{merc} sinks and comes up coughing."},{"node":3,"emoji":"🦴","line":"More skeletons drop from the rafters!"},{"node":4,"emoji":"🔔","line":"Up in the bell tower, something big pulls the rope!"}],"win":"The bells go quiet.","lose":"The squad drags itself out of the water, beaten.","rewards":["Cut loose from the bell rope, half drowned."]}`;

export function deal(seed, arm = 'E') {
  let s = (seed * 0x9E3779B9) >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };  // mulberry32
  const pick = a => a[Math.floor(r() * a.length)];
  const famName = pick(Object.keys(FAM)), f = FAM[famName], size = ((seed - 1) % 4) + 1;  // sizes cycle so every shape is sampled
  const quest = { level: 1 + Math.floor(r() * 10), stars: 1 + Math.floor(r() * 5), mercs: size, family: famName, place: pick(f.places), keywords: [pick(KW.QUALITIES), pick([...KW.THINGS, ...KW.PEOPLE, ...KW.OCCASIONS])] };
  const group = n => { const g = Array.from({ length: n }, () => pick(f.foes)); const c = {}; g.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).map(([k, v]) => v > 1 ? `${v} ${k}s` : `a ${k}`).join(', '); };
  // every draw happens in every arm (same seeds → same quest); the arm only decides what the writer is shown
  const route = SHAPES[size].map((t, i) => {
    const n = i + 1;
    if (t === 'fight' || t === 'room') { const count = t === 'room' ? 4 : size === 1 ? 1 : 3; group(count); const foes = `${count} ${famName}`; /* family + count only (designer): the fight screen shows exactly who, and D-0120 renames foes per quest */ const type = t === 'room' ? 'big fight' : 'fight'; return arm === 'A' ? { node: n, type, count } : { node: n, type, foes }; }
    if (t === 'boss') { group(2); const foes = `${f.boss}, with 2 ${famName}`; return arm === 'A' ? { node: n, type: 'boss fight', boss: f.boss, count: 2 } : { node: n, type: 'boss fight', foes }; }
    pick(SKILLS); const here = skillsAt(quest.place), skill = here[Math.floor(hash(seed, n, 'skill') * here.length)], opts = [skill, ...[0, 1].map(() => pick(SKILLS))].filter((x, k, a) => a.indexOf(x) === k), keyword = pick(KW.THINGS), ifPass = pick(PASS), ifFail = pick(FAIL);
    const base = { node: n, type: 'check', ifPass, ifFail,  // keywords are quest-wide only (designer): a per-node word pulled obstacles off-premise
      ...(t === 'hidden' ? { hiddenUntilReached: true } : {}) };
    const shuffled = [...opts].sort((x, y) => hash(seed, n, x) - hash(seed, n, y));  // C: no position bias toward the engine's own pick
    return arm === 'E' ? { ...base, skill } : arm === 'C' ? { ...base, skillOptions: shuffled } : base;
  });
  // tickets in the quest's reward (D-0126); side draws so the quest stays the same
  const STARS = ['1★', '1.5★', '2★', '2.5★', '3★', '3.5★', '4★'];
  const tickets = [['recruit', 'r'], ['material', 'm']].filter(([, k]) => hash(seed, 'tk', k) < 0.6).map(([kind, k]) => ({ reward: kind, atLeast: STARS[Math.floor(hash(seed, 'tks', k) * (1 + quest.stars))] }));
  const squad = Array.from({ length: size }, () => pick(NAMES)).filter((x, k, a) => a.indexOf(x) === k);

  const cardSystem = `You write quest cards for a dark-fantasy mercenary game. The tone is light and fast, like an arcade game.
Return only JSON: {"title": "...", "emoji": "...", "hook": "...", "image": "..."}
- title: 2-4 words naming the place or the target.
- emoji: one emoji for the card.
- hook: the situation in one short sentence, then a short order ending in "!" that fits the goal.
- image: one line for a painter: the place, the foes, the light.
Build the card from the place, the keywords and the foes you are given; the keywords seed what this quest is about. The game prints the level, stars, gold and route around your words.
Examples from other quests:
${Object.entries(CARD_EX).filter(([k]) => k !== famName).slice(0, 2).map(([, v]) => v).join('\n')}`;
  const cardUser = JSON.stringify({ place: quest.place, keywords: quest.keywords.join(', '), foes: famName, goal: GOALS[Math.floor(hash(seed, 'goal') * GOALS.length)] });

  const pickRule = {
    E: '',
    C: '\nA check node offers skillOptions: pick the one that fits the obstacle best and return it as "skill".',
    A: '\nA check node names no skill: pick the one skill from "skills" that fits the obstacle best and return it as "skill". A fight names how many foes it has: pick that many from "foes" (repeats allowed) to fit the scene and return them as "foes", a list of names.',
  }[arm];
  const nodeShape = arm === 'E' ? '{"node": 1, "emoji": "...", "line": "..."}' : arm === 'C' ? '{"node": 1, "emoji": "...", "line": "...", "skill": "..."}' : '{"node": 1, "emoji": "...", "line": "...", "skill or foes": "..."}';
  const runSystem = `You write the lines a player reads during one quest of a dark-fantasy mercenary game. The tone is light and fast, like an arcade game. A picture and the game's own tags (combat begins, the check, gold, HP) appear next to each line, so your lines carry no numbers.
For each node of the route write:
- "emoji": one emoji for the scene.
- "line": what the squad finds, in one short sentence. End with "!" only when something jumps out at them; otherwise end with a period.
For a check node also write:
- "pass": one plain sentence of what the merc did when it worked, matching ifPass.
- "fail": one plain sentence of what went wrong, matching ifFail.
A fight gives only the foe family and how many; the fight screen shows exactly who. Each check's obstacle belongs to this quest's place and story. A line speaks of the squad as a whole: the player reads it, then picks who tries. In pass and fail, write {merc} where that merc's name goes.${pickRule}
Each reward is a person or a thing the squad brings home. A recruit is someone the squad freed, met or won over on this quest who wants to join; a material is something worth forging that the squad took. For each reward write one short line of where and how it happened. The game builds the person or the material from your line later, so their skills, looks and kind stay unsaid.
Also write "start" (the squad setting out, ending in "..."), "win" and "lose" (one plain sentence each: how the quest ended).
Return only JSON: {"start": "...", "nodes": [${nodeShape}, ...], "win": "...", "lose": "...", "rewards": ["one line per reward, in order"]}
Example from another quest:
${RUN_EX}`;
  const extra = arm === 'A' ? { skills: SKILLS.join(', '), foes: f.foes.join(', ') } : {};
  const runUser = card => JSON.stringify({ quest: card, squad, route, rewards: tickets, ...extra });
  return { quest, route, squad, cardSystem, cardUser, runSystem, runUser };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const d = deal(+(process.argv[2] || 1), process.argv[3] || 'E');
  console.log(`=== CARD (system)\n${d.cardSystem}\n=== CARD (user)\n${d.cardUser}\n=== RUN (system)\n${d.runSystem}\n=== RUN (user)\n${d.runUser('<the card JSON>')}`);
}
