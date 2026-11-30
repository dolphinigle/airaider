// E-0417: the 34 relic subtype icons (D-1103 point 727's final table) and the Reliquary's building sheet (D-1179, D-1181) on the Batch API
// (designer, D-1103 point 728: "also do generate the mssing room images / relic icons", "use batch api"). E-0416's pipeline: 2x2 transparent
// icon sheets, one request draws four; plus E-0415's building-sheet request (gen-building-sheets.mjs promptOf, verbatim) in the same batch.
// gpt-image-2.5-sunburst (D-0570), low, 1024x1024, PNG; icon sheets ask for background "transparent" (D-1103 point 283), the building does not.
//   node gen.mjs dry      writes prompts/<sheet>.txt and batch.jsonl, no API call
//   node gen.mjs submit   uploads the JSONL and creates one batch; state in state.json
//   node gen.mjs poll     batch status; when done saves raw/<sheet>.png and each sheet's usage cost to cost.json (exit 3 while running)
// Key: OPENAI_API_KEY read from the main checkout's .env (never printed, logged or written).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const V5 = path.resolve(here, '../../v5');
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';
const slugOf = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');

// [subtype ('#2' marks a second take, kept in samples/ only), what to draw]. File: public/img/relics/sub/<subtype lowercase, spaces as
// hyphens>.png. Each picks a colour and silhouette apart from its Type's own icon (Metalwork sword and shield, Clothing green cloak,
// Furniture red armchair, Literature blue book, Artwork gold frame) and from its neighbours.
const ICONS = [
  // Metalwork
  [['Melee Weapon', 'a steel battle axe with a broad curved blade and a wooden haft wrapped in red leather'],
   ['Ranged Weapon', 'a curved wooden longbow with a taut string and one arrow with white feather fletching'],
   ['Firearm', 'an old flintlock pistol with a dark walnut wooden stock, a long steel barrel and shiny brass fittings'],
   ['Armour', 'a steel plate breastplate with gold trim, brass rivets and red leather shoulder straps']],
  [['Restraints', 'a pair of heavy dark iron manacles joined by a short iron chain, open'],
   ['Tool', 'a smith\'s hammer with a wooden handle crossed over a pair of black iron tongs'],
   ['Tableware', 'a shiny pewter plate with a silver fork, knife and spoon laid on it'],
   ['Contraption', 'a brass clockwork gadget: a round brass box of interlocking gears with a wind-up key on its side and a little spring']],
  // Clothing
  [['Cape', 'a bright red cape draped in folds, fastened at the top by a gold chain clasp, no one wearing it'],
   ['Hat', 'a wide-brimmed purple cavalier hat with a long white feather plume'],
   ['Boots', 'a pair of tall brown leather boots with brass buckles, standing side by side'],
   ['Gloves', 'a pair of tan leather gloves with wide flared cuffs, laid crossed']],
  [['Clothes', 'a sky-blue linen tunic laid flat with short sleeves and a brown leather belt'],
   ['Accessory', 'a gold amulet on a fine gold chain, a round teal gem set in its centre'],
   // Furniture
   ['Chair', 'a sturdy carved oak chair with a tall slatted back and no cushion, seen at a three-quarter angle'],
   ['Table', 'a small round oak table on three turned legs, seen at a three-quarter angle, a white lace cloth on top']],
  [['Storage', 'a wooden treasure chest bound with dark iron bands and a brass lock, lid closed'],
   ['Bed', 'a small wooden bed with a plump white pillow and a blue patchwork quilt, seen at a three-quarter angle'],
   ['Lighting', 'a brass oil lantern with glass panes and a glowing warm orange flame inside, a ring handle on top'],
   // Baubles
   ['Valuables', 'a small heap of shiny gold coins with a big faceted red ruby on top']],
  [['Curio', 'a small brass orrery: a golden sun ball in the centre with little coloured planets on curved wire arms, on a round stand'],
   ['Ingredient', 'a bundle of fresh green herbs tied with twine beside a red-capped mushroom with white spots'],
   ['Potion', 'a round-bottomed glass potion bottle full of bright pink liquid with a cork stopper'],
   ['Material', 'a rough chunk of blue-grey ore with glinting veins beside a shiny bar-shaped silver ingot']],
  // Literature
  [['Scroll', 'a rolled cream parchment scroll tied with a red ribbon and a red wax seal'],
   ['Map', 'an unrolled old tan treasure map with curled edges, a dotted path and a red X'],
   ['Book', 'a thick closed book bound in green leather with gold corners and a gold clasp, standing upright'],
   ['Journal', 'a small brown leather journal wrapped with a leather strap, a white quill pen across it']],
  [['Recipes', 'a small open cream recipe booklet with a wooden spoon resting across its pages'],
   // Artwork
   ['Painting', 'a small portrait painting of a smiling lady in a dark brown wooden frame, on a little wooden easel'],
   ['Statue', 'a white marble statue bust of a bearded man on a square marble plinth'],
   ['Tapestry', 'a hanging woven tapestry of deep red with a gold lion pattern and fringe, hung from a wooden rod']],
  [['Instruments', 'a golden harp with a curved wooden frame and bright strings'],
   ['Trophy', 'a mounted stag head with large branching antlers on a dark wooden shield-shaped plaque'],
   ['Curio#2', 'a large glass eye with a bright green iris, held in a little brass stand'],
   ['Clothes#2', 'a red wool tunic with long sleeves hanging on a wooden clothes hanger']],
];
const iconPrompt = sheet => `Use: four separate game icons for a fantasy colony-management game: kinds of relics (treasured old objects) a mercenary can hold. They are shown small (about 20 to 40 px) on an item slot, so each must read at a glance as what it is.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: a fully transparent background, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, distinct colours from the other icons, no ground, no tiny details, no text.
${sheet.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

// v5/scripts/gen-building-sheets.mjs promptOf, verbatim (as E-0415)
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const buildingPrompt = b => `Use: an upgrade sheet for one building in a fantasy colony-management game: the same building at its four upgrade tiers, as four tiles for the base grid.
Layout: a 2x2 grid of four equal square panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel seen straight from above like RimWorld, a roofless cutaway showing the walls, floor and furniture inside. The outer walls run along the panel's edges, filling it, with the door in the bottom wall.
Subject: ${b.subject} No people or animals.
Keep the same in all four panels: the footprint, the door position and the layout of the main pieces (${b.anchors}). Each tier keeps what the tier before it had, upgraded, and adds more.
Tier 1: ${b.t1}
Tier 2: ${b.t2}
Tier 3: ${b.t3}
Tier 4: ${b.t4}
${STYLE}`;

export const BUILDINGS = ['Reliquary'];
export { ICONS };
/** Every sheet: [id, prompt, transparent?]. Ids are fixed here (workflow-fixed-ids), never taken from API output. */
export function sheets() {
  const subjects = JSON.parse(fs.readFileSync(path.join(V5, 'scripts/building-subjects.json'), 'utf8'));
  return [
    ...BUILDINGS.map(b => [`building-${slugOf(b)}`, buildingPrompt(subjects[b]), false]),
    ...ICONS.map((s, i) => [`icons-${i + 1}`, iconPrompt(s), true]),
  ];
}
const line = ([id, prompt, transparent]) => ({ custom_id: id, method: 'POST', url: '/v1/images/generations',
  body: { model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(transparent ? { background: 'transparent' } : {}) } });

// ---------------------------------------------------------------- API (E-0415's)
const keyOf = () => {
  for (const f of [path.resolve(here, '../../.env'), '/home/irvan/airaider/.env']) {
    if (!fs.existsSync(f)) continue;
    const k = fs.readFileSync(f, 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, '');
    if (k) return k;
  }
  console.error('No OPENAI_API_KEY in .env.'); process.exit(1);
};
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
let KEY;
const api = async (p, init = {}) => {
  const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(redact(`${p} ${r.status} ${t.slice(0, 400)}`));
  return t;
};
// gpt-image sync rates (E-0379's: $5 / M text in, $8 / M image in, $30 / M out); the Batch API bills half
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const stateFile = path.join(here, 'state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { batches: {} };
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 1));

const mode = process.argv[2];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (mode === 'dry' || mode === 'submit') {
    const chosen = sheets();
    fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
    for (const [id, p] of chosen) fs.writeFileSync(path.join(here, 'prompts', `${id}.txt`), p);
    const jsonl = chosen.map(s => JSON.stringify(line(s))).join('\n') + '\n';
    fs.writeFileSync(path.join(here, 'batch.jsonl'), jsonl);
    console.log(chosen.length, 'sheets:', chosen.map(s => s[0]).join(' '));
    if (mode === 'submit') {
      KEY = keyOf();
      const fd = new FormData(); fd.append('purpose', 'batch'); fd.append('file', new Blob([jsonl], { type: 'application/jsonl' }), 'e0417.jsonl');
      const input = JSON.parse(await api('files', { method: 'POST', body: fd })).id;
      const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/generations', completion_window: '24h' }) }));
      const tag = `b${Object.keys(state.batches).length + 1}`;
      state.batches[tag] = { id: b.id, at: new Date().toISOString(), sheets: chosen.map(s => s[0]) }; save();
      console.log('submitted', tag, b.id, b.status);
    }
  } else if (mode === 'poll') {
    KEY = keyOf();
    const costFile = path.join(here, 'cost.json');
    const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
    fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
    let pending = 0;
    for (const [tag, rec] of Object.entries(state.batches)) {
      if (rec.saved) continue;
      const b = JSON.parse(await api('batches/' + rec.id));
      const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
      console.log(tag, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
      if (!['completed', 'failed', 'expired', 'cancelled'].includes(b.status)) { pending++; continue; }
      if (b.error_file_id) {
        for (const l of (await api(`files/${b.error_file_id}/content`)).trim().split('\n').filter(Boolean)) {
          const o = JSON.parse(l), msg = redact(JSON.stringify(o.response?.body?.error ?? o.error ?? '').slice(0, 300));
          log.push({ at: new Date().toISOString(), batch: rec.id, sheet: o.custom_id, ok: false, error: msg, cost: 0 });
          console.log('  FAILED', o.custom_id, msg);
        }
      }
      if (b.output_file_id) {
        for (const l of (await api(`files/${b.output_file_id}/content`)).trim().split('\n').filter(Boolean)) {
          const o = JSON.parse(l), body = o.response?.body, u = body?.usage;
          if (!body?.data) {
            const msg = redact(JSON.stringify(body?.error ?? o.error ?? '').slice(0, 300));
            log.push({ at: new Date().toISOString(), batch: rec.id, sheet: o.custom_id, ok: false, status: o.response?.status_code ?? null, error: msg, cost: 0 });
            console.log('  FAILED', o.custom_id, msg); continue;
          }
          fs.writeFileSync(path.join(here, 'raw', o.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
          const sync = price(u);
          log.push({ at: new Date().toISOString(), batch: rec.id, sheet: o.custom_id, model: MODEL, size: SIZE, quality: QUALITY, ok: true,
            in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, syncPrice: +sync.toFixed(5), cost: +(sync / 2).toFixed(5), minutes: +mins.toFixed(1) });
          console.log('  saved', o.custom_id, '$' + (sync / 2).toFixed(5));
        }
      }
      rec.saved = true; rec.status = b.status; save();
    }
    fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
    console.log(`total $${log.reduce((s, l) => s + (l.cost || 0), 0).toFixed(5)}${pending ? `; ${pending} batch(es) still running` : ''}`);
    if (pending) process.exitCode = 3;
  } else { console.error('usage: node gen.mjs dry | submit | poll'); process.exit(1); }
}
