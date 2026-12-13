// E-0514: one event banner, direct (a trial, not Batch): gpt-image-2.5-sunburst edits at MEDIUM, a finished hold room as the style reference
// (E-0428's STYLE and STYLE_REF lines). Stops before a call that would pass the cap.
//   node gen.mjs <id>        -> raw/<id>.png, cost logged to cost.json
//   node gen.mjs --dry       -> print every rendered prompt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const CAP = 0.45, EST = 0.045; // dollars: the designer's 0.5 less a margin; a call's top estimate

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
const prompt = id => [FRAME, PROMPTS[id], PEOPLE, STYLE, STYLE_REF].join('\n\n');

const costF = path.join(here, 'cost.json'), log = fs.existsSync(costF) ? JSON.parse(fs.readFileSync(costF, 'utf8')) : [];
const spent = log.reduce((a, r) => a + r.cost, 0);
const id = process.argv[2];
if (id === '--dry') { for (const k of Object.keys(PROMPTS)) console.log(`--- ${k}\n${prompt(k)}\n`); process.exit(0); }
if (!PROMPTS[id]) { console.error('ids:', Object.keys(PROMPTS).join(' ')); process.exit(1); }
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
