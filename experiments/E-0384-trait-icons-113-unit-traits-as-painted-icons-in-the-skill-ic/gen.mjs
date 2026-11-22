// E-0384: the unit trait icons (race, gender, background, body, mark, personality, mood, fight style), E-0212's keyed icon recipe
// (3x3 sheet, cut to 256 px transparent PNGs; the API's transparent background in place of the magenta key, cut by cut-alpha.py) on gpt-image-2.5-sunburst at low (D-0570).
// Designer, 2026-11-22: "you can use openai api key to generate images for the icons to make them look a lot nicer, as usual 3x3.
// as this is for v5 dont reroll."  One test sheet direct, the rest through the OpenAI Batch API (D-0581); no re-roll.
//   node gen.mjs direct <sheet>          one direct call; saves raw/sheet-<s>.png, logs cost.json, cuts raw/icons/
//   node gen.mjs submit <s,s,...>        one batch, one request per sheet; writes raw/batch-<tag>.json
//   node gen.mjs poll <tag>              prints status; when done saves the sheets, logs cost.json, cuts raw/icons/
//   node gen.mjs prompts                 writes every sheet's prompt to prompts/prompt-<s>.txt
// The key: OPENAI_API_KEY from the environment or the main checkout's .env (absolute path); never printed.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw'), OUT = path.join(RAW, 'icons');
fs.mkdirSync(OUT, { recursive: true });
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';
// The model drew a dark vignette instead of the magenta key on three test sheets; the API's own transparent background works, so the
// sheet comes back with real alpha and cut-alpha.py cuts it. The prompt keeps E-0212's magenta lines as tested (they do no harm).
const BG = 'transparent';

// sheet -> nine [file name (kind-name, spaces as hyphens), what to draw]; a "-2" name is a second take (a different picture) of a hard one.
// Pictures stay clear of the skill icons (sword, bow, staff, dove with halo, seedling, winged sandal, pickaxe, pot, saw, spool, tent,
// palette, handshake, banner, horned skull, rune stone, anvil, hooded thief, horse head, doctor bag, green flask), the attribute icons
// (STR arm, DEX dagger, CON heart and shield, INT open book, CHA mask) and the goods (essences, mushrooms, bombs, poison, hourglass sand).
export const SHEETS = {
  a: [
    ['race-northerner', 'a big white-blue snowflake in front of a small snowy green pine tree'],
    ['race-westerner', 'a red-orange setting sun half hidden behind a small grey stone castle tower'],
    ['race-easterner', 'a pink-gold rising sun half hidden behind a small red curved pagoda roof'],
    ['race-southerner', 'a blazing yellow sun behind a small green palm tree'],
    ['race-wolfkin', 'a friendly grey wolf head with pointed ears and amber eyes, facing forward'],
    ['race-catfolk', 'a friendly orange tabby cat head with big pointed ears and green eyes, facing forward'],
    ['race-elf', 'a long pointed elven ear with a gold ear cuff and a small green leaf tucked behind it'],
    ['race-dragonkin', 'a red dragon head with golden horns and gold eyes, facing forward'],
    ['race-orc', 'a green orc head with two big white tusks, a black topknot and a friendly grin, facing forward'],
  ],
  b: [
    ['gender-man', 'a bold blue male symbol (a circle with an arrow pointing up and right), chunky and glossy'],
    ['gender-woman', 'a bold pink female symbol (a circle with a small cross below), chunky and glossy'],
    ['mark-sharp-eyed', 'a wide open eye with a bright blue iris and a white glint, sharp lashes'],
    ['mark-scarred', 'a jagged pink scar with black stitches across it, on a round tan skin-coloured disc'],
    ['mood-depressive', 'a dark grey rain cloud with heavy blue raindrops falling'],
    ['mood-pessimist', 'a clear glass tumbler only half full of water'],
    ['mood-optimist', 'a bright rainbow arc with a small white fluffy cloud at each end'],
    ['mood-sanguine', 'a round beaming yellow happy face with rosy cheeks'],
    ['mark-scarred-2', 'a tan face cheek in profile with three red claw-scar lines slashed across it'],
  ],
  c: [
    ['background-soldier', 'a dented steel soldier helmet with a red plume'],
    ['background-farmer', 'a straw farmer hat with a sprig of golden wheat in its band'],
    ['background-hunter', 'a brown hunting horn on a leather strap'],
    ['background-thief', 'a black iron grappling hook with a coiled rope'],
    ['background-sailor', 'a dark iron ship anchor with a rope wound around it'],
    ['background-laborer', 'a wooden wheelbarrow loaded with grey stones'],
    ['background-thug', 'a heavy wooden club studded with iron spikes'],
    ['background-bandit', 'a wide-brimmed dark outlaw hat with a red bandana tied around its band'],
    ['background-merchant', 'a wooden abacus with a small stack of gold coins beside it'],
  ],
  d: [
    ['background-entertainer', 'a red and yellow jester hat with three bells'],
    ['background-cook', 'a white chef toque hat with a wooden spoon leaning on it'],
    ['background-mercenary', 'a double-bladed battle axe with a gold coin hanging from its haft'],
    ['background-monk', 'a loop of large wooden prayer beads with a tassel'],
    ['background-priest', 'a golden incense censer on a chain with soft white smoke'],
    ['background-apprentice', 'a short wooden magic wand with a bright yellow spark at its tip'],
    ['background-smith', 'blacksmith tongs holding a glowing orange horseshoe'],
    ['background-physician', 'a white plague-doctor beak mask with round glass eyes'],
    ['background-scholar', 'a pair of round spectacles resting on a stack of three closed books'],
  ],
  e: [
    ['background-artisan', 'a wooden mallet crossed with a steel carving chisel'],
    ['background-officer', 'a gold officer medal hanging on a red and white ribbon'],
    ['background-knight', 'a blue kite shield with a gold lion emblem'],
    ['background-noble', 'a gold crown set with red and blue gems'],
    ['background-assassin', 'a curved black dagger dripping bright green poison'],
    ['background-witch', 'a witch broomstick of twigs tied to a crooked wooden handle'],
    ['background-wizard', 'a tall purple wizard hat covered in gold stars and moons'],
    ['background-freed-thrall', 'a broken iron shackle with its chain snapped apart'],
    ['background-shaman', 'a bone totem staff topped with a small horned animal skull and feathers'],
  ],
  f: [
    ['background-courtier', 'an ornate open folding hand fan in red and gold lace'],
    ['body-strong', 'a heavy black iron kettlebell'],
    ['body-weak', 'a thin brown twig snapping in two'],
    ['body-tough', 'a stack of three solid grey stone blocks'],
    ['body-frail', 'a pale cracked eggshell'],
    ['body-nimble', 'a white rabbit in mid leap'],
    ['body-clumsy', 'a yellow banana peel'],
    ['body-clever', 'a wise brown owl with big round eyes'],
    ['body-dim', 'an old iron lantern with dark glass and no flame, a curl of grey smoke above it'],
  ],
  g: [
    ['body-tall', 'a giraffe head on a long spotted neck'],
    ['body-short', 'a small wooden three-legged step stool'],
    ['body-fat', 'a plump round pink pig'],
    ['body-skinny', 'a pink flamingo standing on one thin leg'],
    ['body-handsome', 'a silver hand mirror with a white sparkle on its glass'],
    ['body-very-handsome', 'an ornate gold hand mirror with big gold sparkles around it'],
    ['body-beautiful', 'a single pink rose'],
    ['body-very-beautiful', 'a lush pink rose in full bloom with big gold sparkles around it'],
    ['body-ugly', 'a warty green toad'],
  ],
  h: [
    ['body-very-ugly', 'a warty green troll face with a big crooked nose and snaggle teeth'],
    ['body-dim-2', 'a lumpy grey rock with a dull sleepy face, eyes half closed'],
    ['personality-brave', 'a golden lion head with a full mane'],
    ['personality-craven', 'a startled white chicken'],
    ['personality-calm', 'a pink lotus flower floating on a round lily pad'],
    ['personality-wrathful', 'a volcano erupting red lava'],
    ['personality-humble', 'a small violet flower bowing its head'],
    ['personality-proud', 'a peacock with its blue and green tail fanned open'],
    ['personality-patient', 'a slow green snail with a spiral shell'],
  ],
  i: [
    ['personality-reckless', 'a stick of red dynamite with a sparking fuse'],
    ['personality-gregarious', 'a colourful party horn blowing confetti'],
    ['personality-quiet', 'a small grey mouse sitting still'],
    ['personality-kind', 'two open cupped hands offering a small warm golden glow'],
    ['personality-cruel', 'a black thorny bramble with sharp red thorns'],
    ['personality-stubborn', 'a brown bull head with big curved horns'],
    ['personality-fickle', 'a swirling grey-blue whirlwind with a few leaves caught in it'],
    ['personality-zealous', 'a blazing torch with a tall orange flame'],
    ['personality-cynical', 'a black crow with one eye half closed in doubt'],
  ],
  j: [
    ['personality-chaste', 'a single white lily flower'],
    ['personality-lustful', 'a pair of glossy red lips'],
    ['personality-honest', 'a golden balance scale with its two pans perfectly level'],
    ['personality-deceitful', 'an orange fox head with a sly grin'],
    ['personality-temperate', 'a green teacup on a saucer with gentle steam'],
    ['personality-greedy', 'a bulging sack of gold coins with coins spilling out'],
    ['personality-diligent', 'a busy honeybee with striped body and clear wings'],
    ['personality-lazy', 'a sleepy sloth hanging from a branch'],
    ['personality-humble-2', 'a plain brown clay bowl holding a single bread roll'],
  ],
  k: [
    ['style-two-handed-heavy', 'a huge two-handed iron warhammer'],
    ['style-two-handed-graceful', 'a long slim curved two-handed greatsword with a wrapped grip'],
    ['style-polearm', 'a halberd with a steel axe blade and spike on a long wooden pole'],
    ['style-weapon-and-shield', 'a round wooden shield with an iron rim and a short sword behind it'],
    ['style-dual-wield', 'two short swords crossed'],
    ['style-single-weapon', 'a slim fencing rapier with a gold basket hilt'],
    ['style-unarmed', 'a clenched fist wrapped in white cloth tape'],
    ['style-natural-weapons', 'three sharp curved animal claws with slash marks'],
    ['style-beast-form', 'a big glowing amber beast paw print'],
  ],
  l: [
    ['style-unorthodox', 'a sturdy closed umbrella held like a sword'],
    ['style-bow', 'a leather quiver full of feathered arrows'],
    ['style-crossbow', 'a wooden crossbow loaded with a bolt'],
    ['style-throwing', 'three silver throwing stars'],
    ['style-firearm', 'a wooden flintlock pistol with brass fittings'],
    ['style-fire', 'an open palm conjuring a ball of fire'],
    ['style-frost', 'an open palm conjuring a swirl of pale blue ice shards'],
    ['style-lightning', 'an open palm crackling with a yellow lightning bolt'],
    ['style-dark', 'an open palm holding a swirling black-purple shadow orb'],
  ],
  m: [
    ['style-elemental', 'an open palm with three small orbs of fire, ice and lightning circling it'],
    ['style-blood', 'an open palm with a floating glowing crimson drop'],
    ['style-fae', 'a pair of glittering iridescent fairy wings'],
    ['style-holy', 'a radiant golden sunburst with a white four-pointed star at its centre'],
    ['style-nature', 'a glowing green leaf wrapped in a spiral of light'],
    ['style-faith', 'two hands pressed together in prayer, glowing softly'],
    ['style-draconic', 'a glowing golden dragon eye with a slit pupil'],
    ['style-animal-companion', 'a brown hawk perched on a leather falconry glove'],
    ['style-unorthodox-2', 'a big iron frying pan held like a weapon'],
  ],
};

export const promptFor = icons => `Use: nine separate game icons for a fantasy colony-management game: the traits a mercenary can have (people, background, body, personality and fighting style). They are shown small (about 20 to 40 px) beside numbers, so each must read at a glance.
Layout: exactly nine separate icons arranged in an even 3x3 grid, each centred in its own equal third of the image, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every icon: one flat solid pure magenta (#FF00FF) background, the same everywhere, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its third, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${icons.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.
Background: one even flat pure magenta (#FF00FF) everywhere behind and between the icons, edge to edge, so each icon can be cut out cleanly.`;

const envFile = '/home/irvan/airaider/.env';
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
const api = async (p, init = {}) => {
  const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(redact(`${p} ${r.status} ${t.slice(0, 400)}`));
  return t;
};
const upload = async (buf, name, type, purpose) => {
  const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name);
  return JSON.parse(await api('files', { method: 'POST', body: fd })).id;
};
// The sync price at the published rates (text in $5, image in $8, image out $30 per 1M); the batch bill is half of it.
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const costFile = path.join(here, 'cost.json');
const readLog = () => (fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : []);
const savePrompt = sh => { const p = promptFor(SHEETS[sh]); fs.writeFileSync(path.join(here, 'prompts', `prompt-${sh}.txt`), p); return p; };
const saveSheet = (sh, b64) => {
  const png = path.join(RAW, `sheet-${sh}.png`);
  fs.writeFileSync(png, Buffer.from(b64, 'base64'));
  const f = spawnSync('python3', [path.join(here, 'cut-alpha.py'), png, OUT, SHEETS[sh].map(([n]) => n).join(',')]);
  return f.status === 0 ? 'cut ok ' + String(f.stdout).trim() : 'cut FAIL ' + String(f.stderr).slice(0, 300);
};

const [mode, arg] = process.argv.slice(2);
if (import.meta.url === `file://${process.argv[1]}`) {
  if (mode === 'prompts') { for (const sh of Object.keys(SHEETS)) savePrompt(sh); console.log('wrote', Object.keys(SHEETS).length, 'prompts'); process.exit(0); }
  if (!KEY) { console.error('No OPENAI_API_KEY.'); process.exit(1); }
  if (mode === 'direct') {
    const prompt = savePrompt(arg), t0 = Date.now();
    const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', background: BG }) });
    const j = await r.json().catch(() => null), u = j?.usage, sync = price(u);
    const log = readLog();
    log.push({ at: new Date().toISOString(), sheet: arg, model: MODEL, size: SIZE, quality: QUALITY, mode: 'direct', status: r.status, usage: u ?? null, cost: +sync.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
    fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
    if (!j?.data) { console.log('no image', r.status, redact(JSON.stringify(j).slice(0, 400))); process.exit(2); }
    console.log('saved', arg, 'out', u?.output_tokens, '$' + sync.toFixed(5), saveSheet(arg, j.data[0].b64_json));
  } else if (mode === 'submit') {
    const sheets = arg.split(',');
    const tag = `r${Date.now()}`;
    const lines = sheets.map(sh => JSON.stringify({ custom_id: `sheet-${sh}`, method: 'POST', url: '/v1/images/generations', body: { model: MODEL, prompt: savePrompt(sh), size: SIZE, quality: QUALITY, n: 1, output_format: 'png', background: BG } })).join('\n') + '\n';
    const input = await upload(Buffer.from(lines), `${tag}.jsonl`, 'application/jsonl', 'batch');
    const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/generations', completion_window: '24h' }) }));
    fs.writeFileSync(path.join(RAW, `batch-${tag}.json`), JSON.stringify({ at: new Date().toISOString(), sheets, batch: b.id }, null, 1));
    console.log('submitted', tag, b.id);
  } else if (mode === 'poll') {
    const st = JSON.parse(fs.readFileSync(path.join(RAW, `batch-${arg}.json`), 'utf8'));
    const b = JSON.parse(await api('batches/' + st.batch));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(st.batch, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
    if (b.error_file_id) console.log('errors:', redact((await api(`files/${b.error_file_id}/content`)).slice(0, 600)));
    if (b.status !== 'completed' || !b.output_file_id) process.exit(b.status === 'failed' || b.status === 'expired' ? 2 : 3);
    const log = readLog();
    for (const ln of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
      const out = JSON.parse(ln), sh = out.custom_id.replace('sheet-', ''), body = out.response?.body, u = body?.usage;
      if (log.some(r => r.batch === st.batch && r.sheet === sh)) continue;
      const sync = price(u);
      log.push({ at: new Date().toISOString(), sheet: sh, model: MODEL, size: SIZE, quality: QUALITY, mode: 'batch', batch: st.batch, status: out.response?.status_code ?? null, usage: u ?? null, syncPrice: +sync.toFixed(5), cost: +(sync / 2).toFixed(5), minutes: +mins.toFixed(1), ok: !!body?.data });
      if (!body?.data) { console.log('no image for', sh, redact(JSON.stringify(out).slice(0, 400))); continue; }
      console.log('saved', sh, 'out', u?.output_tokens, 'batch $' + (sync / 2).toFixed(5), saveSheet(sh, body.data[0].b64_json));
    }
    fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  } else { console.error('usage: node gen.mjs <direct <s> | submit <s,...> | poll <tag> | prompts>'); process.exit(1); }
}
