// E-0514: one event banner, direct (a trial, not Batch): gpt-image-2.5-sunburst edits at MEDIUM, a finished hold room as the style reference
// (E-0428's STYLE and STYLE_REF lines). Stops before a call that would pass the cap.
//   node gen.mjs <id>        -> raw/<id>.png, cost logged to cost.json
//   node gen.mjs --dry       -> print every rendered prompt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const CAP = 0.50, EST = 0.017; // round 3: the designer's $0.50 cap itself, one measured call ($0.0163) of margin; // dollars: the designer's 0.5 for the whole experiment, less a margin; a call's top estimate (measured $0.016)

const STYLE = 'Style: clean modern game illustration with crisp dark lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const STYLE_REF = 'The attached picture is a finished room from this game: draw in exactly its art style (the same lineart weight, flat colour blocks, cel shading, palette and light). Take only the style from it, none of its content or layout.';
const FRAME = 'A wide event illustration for a fantasy mercenary-company management game, shown on the event\'s card: one clear moment, read at a glance, the main action in the middle third, seen from eye level a little above.';
const PEOPLE = 'Every person is a good-looking adult, drawn attractive and fit, fully and properly clothed.';

export const PROMPTS = {
  snowball: 'A winter morning in the snowy courtyard of a timber-and-stone mercenary fort. Five adult mercenaries of mixed peoples laugh in a snowball fight: a burly green-skinned orc man, a woman with cat ears and a tail, a broad bearded northern man, a slim elf woman and a grey-furred wolf-headed man. One ducks behind a barrel, one winds up a throw, snow puffs burst in the air. Snow on the roofs, warm light in the windows, a pale blue sky.',
  thieves: 'Night outside the timber storehouse of a mercenary fort. Two hooded thieves slip out of a side door, one with a stack of timber planks on his shoulder, one with a bulging sack, glancing back over her shoulder; a lantern hangs by the door, a big moon, long blue shadows, a guard dog asleep by a barrel. Sly and mischievous, not grim.',
  feast: 'A long feast table set up in a mercenary fort\'s courtyard in bright daylight: roast meats, round loaves, bowls of fruit, pies and jugs; strings of little flags overhead. Adult mercenaries of mixed peoples (an orc, a catfolk woman, an elf, a dark-skinned southern man, a dragon-horned woman) crowd round cheering and passing plates, and a cook in an apron carries in a huge steaming pot.',
  cough: 'Inside a simple timber barracks room of a mercenary fort on a grey rainy day: three mercenaries wrapped in blankets on their bunks, one coughing into his fist, one with a cold cloth on her forehead; a medic holds up the last small medicine bottle and frowns at the bare, empty shelf beside her, with nothing else on it; rain streaks the window. Cosy and a little gloomy, not grim.',
  healer: 'At the open wooden gate of a mercenary fort, a travelling healer, a handsome woman in her forties in a long green hooded cloak with a walking staff and a pack hung with dried herb bundles and little bottles, holds out a round glass flask of glowing red healing potion to a grateful armoured mercenary; a donkey loaded with herbs waits behind her; golden afternoon light.',
  rats: 'Inside a mercenary fort\'s food storeroom at night: a swarm of cartoon rats spills out of torn grain sacks and gnawed cheese wheels, a crate of apples tipped over; a cook in an apron bursts in through the door with a lantern held high and a broom, shocked. Comic, not gross.',
  strongbox: 'The work yard of a mercenary fort in sunshine: two adult mercenaries digging a new trench have just uncovered an old iron-bound strongbox; its lid is open and gold coins spill out and glitter; one laughs and leans on her shovel, the other kneels and lifts a double handful of coins.',
  war: 'A battle seen from a little distance on a snowy hillside: on the left, northern warriors in furs with round painted shields and axes under a pale blue banner with a white wolf\'s head; on the right, western knights in plate armour on horseback under a red banner with a gold lion; the two lines crash together in the middle, snow and banners whipping in the wind, mountains behind. Heroic, not gory: no blood.',
};

// round 3 (the designer: "the PICTURE should be like the snowball fight ones, full picture. but just have the sprites also doing on bottom left"):
// a unit or life event's full picture with painted people acting it out, its cast matching the sprites' peoples and genders
Object.assign(PROMPTS, {
  'ev-wedding': 'At the open timber gate of a mercenary fort dressed with garlands of white and pink flowers on a spring day: a green-skinned orc woman bride in a simple white-and-green dress with flowers in her braided hair and a tall fair-haired western man groom in a smart blue coat hold hands and laugh under an arch of flowers, while the company cheers around them, men and women of mixed peoples throwing petals, a feast table with a big cake behind.',
  'ev-faiths': 'In a small candle-lit shrine room of a mercenary fort: a slim elf priestess in pale robes, a lit taper in her hand, turns from the altar candles and glares at an eastern man in a rogue\'s dark leather coat who leans on a pillar with his arms folded and a sly half-smile, asking his question; one candle has toppled over on the altar between them, a curl of smoke rising. Tense and a little comic, not grim.',
  'ev-kitchen': 'In the warm kitchen of a mercenary fort: a big, burly green-skinned orc cook in an apron proudly ladles stew from a huge steaming black pot over the hearth, while hungry mercenaries of mixed peoples, men and women, line up with wooden bowls; one at the front already scrapes her bowl clean and grins.',
  'ev-comfort': 'In a steamy laundry of a mercenary fort: a nervous dark-skinned southern man in plain, worn work clothes with a simple iron collar, a bonded servant, kneels on the floor to gather a spilled basket of wet white sheets; a kind woman with cat ears and a tail, in a healer\'s apron, kneels beside him and helps pick them up with a gentle, quiet smile; washtubs and hanging sheets behind. Warm and tender.',
  'ev-brew': 'In the apothecary of a mercenary fort: a dragon-horned woman with a few scales on her cheeks and a scaled tail, in an alchemist\'s apron, lifts a round glass flask of glowing red healing potion out of a small bubbling cauldron, delighted, beside a pile of leftover roots and peelings on the worktable; jars and drying herbs all around.',
});

// round 2 (D-1103 point 1476): a unit event's backdrop, a place with no people, for the cast's sprites to stand on
const STAGE = 'A backdrop for a game scene: the place only, with no people or animals in it anywhere, seen straight on from the front at eye level, like a stage set. The floor fills the whole bottom quarter of the picture, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, level, open floor, empty, with nothing standing or lying on it, running on past the bottom edge toward the viewer. Everything else stands at the back of that floor, its feet on the three-quarter line. Scale: a standing adult on the floor would be about half the picture\'s height, so the furniture is sized to match.';
export const STAGES = {
  'bg-kitchen': 'The kitchen of a mercenary fort in the afternoon: a big hearth with a huge black pot of stew bubbling and steaming over the fire, a long wooden counter with a stack of clean bowls, a ladle, onions, carrots and herbs hanging from a beam, warm firelight.',
  'bg-workyard': 'The work yard of a mercenary fort at the end of the day: stacked timber, a sawhorse with a half-cut log, tools on a rack, a low stone wall, a small campfire at the back with two upturned crates as seats, orange sunset light.',
  'bg-shrine': 'A small, cosy prayer room in a mercenary fort, no bigger than a bedroom: on the left a low stone altar with a row of lit candles, and one tall candle lying knocked over on its side on the altar top, its flame out and a curl of smoke rising from it; on the right a carved wooden god-figure in a wall alcove; incense smoke, soft golden light through a narrow window. The middle of the back wall is plain.',
  'bg-shrine-v1': 'A small shrine room in a mercenary fort: a stone altar at the back with rows of lit candles, one candle knocked over and smoking, a carved wooden god-figure in an alcove, incense smoke, soft golden light through a narrow window.',
  'bg-laundry': 'The laundry of a mercenary fort: big wooden washtubs with suds, lines of white sheets hung to dry across the room, a washboard, baskets of folded linen on a shelf at the back, steam and soft morning light.',
  'bg-smithy': 'A blacksmith\'s forge in a mercenary fort: a glowing forge with a bellows at the back, an anvil, hammers and tongs on a rack, and on a workbench at the back an open wooden crate overflowing with bent, crooked iron nails, sparks in the air.',
  'bg-apothecary': 'An apothecary room in a mercenary fort: shelves of jars and dried roots at the back, a worktable with a small cauldron giving off a red glow and a big round glass flask of glowing red healing potion beside it, bundles of herbs hanging from the ceiling.',
  'bg-library': 'A library in a mercenary fort late at night: tall bookshelves along the back wall; on the far left, a small wooden reading table with a stack of open books and a single short candle burning low, its warm pool of light; moonlight through a window on the right; deep blue shadows. The middle of the room is open.',
  'bg-library-v1': 'A library in a mercenary fort late at night: tall bookshelves at the back, a wooden reading table with a stack of open books and a single short candle burning low, moonlight through a window, deep blue shadows and one warm pool of light.',
  'bg-wedding': 'The open timber gate of a mercenary fort dressed for a wedding on a spring day: garlands of white and pink flowers over the gate, ribbons and paper lanterns, a long feast table along the back with a big cake, roast and jugs, flower petals drifting in the air, green hills and blue sky beyond.',
};
// round 2: the three versions of a picture with people (male only, female only, mixed; the mixed ones are round 1's snowball and feast)
export const VERSIONS = {
  'snowball-m': PROMPTS_ROUND1 => PROMPTS_ROUND1.snowball.replace('Five adult mercenaries of mixed peoples laugh in a snowball fight: a burly green-skinned orc man, a woman with cat ears and a tail, a broad bearded northern man, a slim elf woman and a grey-furred wolf-headed man.', 'Five adult men, mercenaries of mixed peoples, laugh in a snowball fight: a burly green-skinned orc man, a tall, broad-shouldered grown man with cat ears, a tail and stubble on his jaw, a broad bearded northern man, a slim elf man and a grey-furred wolf-headed man. Only men, no women; every one of them clearly a grown man in his twenties or thirties.'),
  'snowball-f': PROMPTS_ROUND1 => PROMPTS_ROUND1.snowball.replace('Five adult mercenaries of mixed peoples laugh in a snowball fight: a burly green-skinned orc man, a woman with cat ears and a tail, a broad bearded northern man, a slim elf woman and a grey-furred wolf-headed man.', 'Five adult women, mercenaries of mixed peoples, laugh in a snowball fight: a strong green-skinned orc woman with long hair and a clearly feminine figure, a woman with cat ears and a tail, a tall braided northern woman, a slim elf woman and a woman with grey wolf ears and a wolf tail. Only women, no men.'),
  'feast-m': PROMPTS_ROUND1 => PROMPTS_ROUND1.feast.replace('Adult mercenaries of mixed peoples (an orc, a catfolk woman, an elf, a dark-skinned southern man, a dragon-horned woman) crowd round cheering and passing plates, and a cook in an apron carries in a huge steaming pot.', 'Adult men, mercenaries of mixed peoples (an orc man, a man with cat ears, an elf man, a dark-skinned southern man, a dragon-horned man), crowd round cheering and passing plates, and a male cook in an apron carries in a huge steaming pot. Only men, no women.'),
  'feast-f': PROMPTS_ROUND1 => PROMPTS_ROUND1.feast.replace('Adult mercenaries of mixed peoples (an orc, a catfolk woman, an elf, a dark-skinned southern man, a dragon-horned woman) crowd round cheering and passing plates, and a cook in an apron carries in a huge steaming pot.', 'Adult women, mercenaries of mixed peoples (an orc woman, a catfolk woman, an elf woman, a dark-skinned southern woman, a dragon-horned woman), crowd round cheering and passing plates, and a female cook in an apron carries in a huge steaming pot. Only women, no men.'),
};

const prompt = id => STAGES[id] ? [STAGE, STAGES[id], STYLE, STYLE_REF].join('\n\n')
  : VERSIONS[id] ? [FRAME, VERSIONS[id](PROMPTS), PEOPLE, STYLE, STYLE_REF].join('\n\n')
  : [FRAME, PROMPTS[id], PEOPLE, STYLE, STYLE_REF].join('\n\n');
const ALL = { ...PROMPTS, ...STAGES, ...VERSIONS };

const costF = path.join(here, 'cost.json'), log = fs.existsSync(costF) ? JSON.parse(fs.readFileSync(costF, 'utf8')) : [];
const spent = log.reduce((a, r) => a + r.cost, 0);
const id = process.argv[2];
if (id === '--dry') { for (const k of Object.keys(ALL)) console.log(`--- ${k}\n${prompt(k)}\n`); process.exit(0); }
if (!ALL[id]) { console.error('ids:', Object.keys(ALL).join(' ')); process.exit(1); }
if (spent + EST > CAP) { console.error(`cap: spent $${spent.toFixed(3)}, a call could pass $${CAP}`); process.exit(2); }
const KEY = fs.readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
fs.writeFileSync(path.join(here, 'prompts', `${id}.txt`), prompt(id));
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt(id)); fd.append('size', '1536x1024'); fd.append('quality', 'medium'); fd.append('n', '1'); fd.append('output_format', 'jpeg');
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', 'style-ref.png'))], { type: 'image/png' }), 'style-ref.png');
const t0 = Date.now();
const res = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!res.data) { console.error(JSON.stringify(res.error || res).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${id}.jpg`), Buffer.from(res.data[0].b64_json, 'base64'));
const secs = Math.round((Date.now() - t0) / 1000), cost = +price(res.usage).toFixed(5);
log.push({ at: new Date().toISOString(), tag: id, usage: res.usage ?? null, cost, secs });
fs.writeFileSync(costF, JSON.stringify(log, null, 1));
console.log(`${id}.jpg $${cost.toFixed(3)} ${secs}s (total $${(spent + cost).toFixed(3)})`);
