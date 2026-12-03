// E-0441: a tile picture for each recipe of a good that has several recipes in one building (the designer, 2026-12-04: "for tiles that
// have multiple recipes, pls make each recipe image different. for example, you can get milk from vegetables and grain. you can make one
// cow one goat for example."). 36 recipe keys (17 goods), each drawn new, the pairs side by side on one sheet so each pair contrasts.
// E-0415's Batch API flow and E-0379's 2x2 tile prompt and cutter; gpt-image-2.5-sunburst at medium (D-1203), 1024x1024, PNG.
//   node gen.mjs dry | submit [sheet...] | poll
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
// each building's tile ground (E-0205's table, as E-0415)
const G = {
  Pasture: 'green pasture grass with a bit of straw', Tailor: 'light wooden plank floor with a woven rug', Smithy: 'dark sooty stone floor',
  'Alchemy Lab': 'purple-grey flagstone floor', Kitchen: 'grey kitchen flagstone floor', Brewery: 'grey kitchen flagstone floor', Scriptorium: 'warm wooden plank floor',
};
// [building, tile key (tiles.ts tileKey: good/recipe), what the panel shows]; a recipe's own input is in its picture, so two recipes of a good never look alike
const TILES = [
  [['Pasture', 'milk/vegetables', 'a black-and-white dairy cow eating carrots and cabbages from a wooden trough, with a wooden pail of fresh milk beside her'],
   ['Pasture', 'milk/grain', 'a white goat with small horns eating golden grain from a wooden feed box, with a small tin can of goat milk beside her'],
   ['Pasture', 'meat/vegetables', 'a muddy pig pen with two pink pigs eating vegetable scraps and turnips from a trough'],
   ['Pasture', 'meat/grain', 'a fenced chicken run with plump brown hens pecking scattered golden grain around a wooden feeder']],
  [['Pasture', 'wool/vegetables', 'two fluffy white sheep eating turnips and cabbages from a trough, with a basket of shorn white wool'],
   ['Pasture', 'wool/grain', 'a shaggy brown alpaca eating golden grain from a manger, with a basket of shorn brown fleece'],
   ['Scriptorium', 'parchment/hides', 'an animal hide stretched tight on a square wooden frame, with a curved scraping knife and a stack of cream parchment sheets'],
   ['Scriptorium', 'parchment/flax', 'a wooden vat of pale flax pulp with a paper-making mould, wet sheets drying on a rack and a bundle of flax stalks']],
  [['Tailor', 'basic clothes/linen', 'a table of folded pale cream linen tunics and shirts beside a bolt of linen cloth and a flax-coloured thread spool'],
   ['Tailor', 'basic clothes/wool', 'a table of chunky knitted grey and brown wool tunics and sweaters beside big balls of wool yarn and knitting needles'],
   ['Tailor', 'hats/grain', 'a table of woven golden straw hats with bundles of straw and a half-woven hat'],
   ['Tailor', 'hats/wool', 'a wooden hat block holding a grey felt hat, with more felt hats and tufts of wool on the table']],
  [['Tailor', 'cloak/wool+oil', 'a dress form wearing a heavy brown waxed wool travel cloak with a hood, beside a flask of oil and a brush'],
   ['Tailor', 'cloak/velvet', 'a dress form wearing a rich crimson velvet cloak with a gold clasp and gold trim, beside a bolt of velvet'],
   ['Smithy', 'iron/ore+wood', 'a squat clay bloomery furnace fed with split logs, a heap of reddish ore and a pile of firewood, with a few iron bars'],
   ['Smithy', 'iron/ore+coal', 'a tall stone blast furnace roaring over a heap of black coal with big leather bellows, reddish ore and glowing iron bars']],
  [['Alchemy Lab', 'oil/fish', 'a barrel of silver fish beside a press dripping amber fish oil into clay jars'],
   ['Alchemy Lab', 'oil/flax', 'a wooden screw press squeezing golden flax seeds, with bottles of pale golden linseed oil and flax bundles'],
   ['Alchemy Lab', 'dye/flowers+lye', 'two vats of bright pink and yellow dye with flower petals floating in them, a basket of flowers and a crock of lye'],
   ['Alchemy Lab', 'dye/mushrooms+lye', 'two vats of deep brown and violet dye with mushroom pieces in them, a basket of mushrooms and a crock of lye']],
  [['Alchemy Lab', 'poison/flowers+moonshine', 'a small glass still dripping a green liquid into vials, with purple foxglove and blue monkshood flowers and a jug of spirits'],
   ['Alchemy Lab', 'poison/mushrooms+moonshine', 'a small glass still dripping a dark liquid into vials, with red white-spotted toadstools and a jug of spirits'],
   ['Brewery', 'moonshine/grog+coal', 'a copper pot still over a coal fire, fed from a rough barrel of brown grog, clear spirits dripping into a jug'],
   ['Brewery', 'moonshine/mead+coal', 'a copper pot still over a coal fire, fed from an oak cask of golden mead and a honey pot, golden spirits dripping into a jug']],
  [['Kitchen', 'gruel/grain+water', 'an iron pot of thick oat porridge with a sack of grain and a bucket of water'],
   ['Kitchen', 'gruel/vegetables+water', 'an iron pot of thick orange vegetable mash with carrots, turnips and a bucket of water'],
   ['Kitchen', 'soup/fish+water', 'a big iron pot of clear fish soup with whole fish on a cutting board and a bucket of water'],
   ['Kitchen', 'soup/mushrooms+water', 'a big iron pot of creamy brown mushroom soup with a basket of mushrooms and a bucket of water']],
  [['Kitchen', 'meal/vegetables+eggs+fish', 'a wooden table with plates of grilled fish, fried eggs and steamed green vegetables'],
   ['Kitchen', 'meal/vegetables+mushrooms+fish', 'a wooden table with plates of baked fish under sauteed mushrooms and roasted carrots'],
   ['Kitchen', 'meal/vegetables+eggs+mushrooms', 'a wooden table with a big mushroom omelette in a pan and a bowl of salad vegetables'],
   ['Kitchen', 'meal/eggs+fish+mushrooms', 'a wooden table with a golden fish pie, halved boiled eggs and a bowl of mushrooms']],
  [['Kitchen', 'preserved food/fish+salt+pottery', 'clay crocks of salted fish packed in coarse salt, with a salt sack and a fish on a board'],
   ['Kitchen', 'preserved food/vegetables+salt+pottery', 'clay crocks of pickled cucumbers and sauerkraut with a salt sack and fresh cabbages'],
   ['Kitchen', 'feast/meal+soup+jerky', 'a long feast table with a steaming soup tureen, full plates and a platter of dark dried meat jerky'],
   ['Kitchen', 'feast/meal+soup+preserved food', 'a long feast table with a steaming soup tureen, full plates and sealed jars of pickles and preserves']],
];
const tilePrompt = sheet => `Use: four separate square work-plot tiles for a fantasy colony-management game, one tile for each way a production building makes a good.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${sheet.map(([b, , d], i) => `Panel ${i + 1}: on ${G[b]}: ${d}.`).join('\n')}
${sheet.some(([b]) => b === 'Pasture') ? 'Farm animals where a panel names them; no people.' : 'No people or animals.'} Each panel keeps a similar scale of detail.
${STYLE}`;
export { TILES };
/** Every sheet: [id, prompt]. Ids are fixed here (workflow-fixed-ids), never taken from API output. */
export const sheets = () => TILES.map((s, i) => [`recipes-${i + 1}`, tilePrompt(s)]);
const line = ([id, prompt]) => ({ custom_id: id, method: 'POST', url: '/v1/images/generations', body: { model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png' } });

// ---------------------------------------------------------------- API
const keyOf = () => {
  for (const f of [path.resolve(here, '../../.env'), path.resolve(here, '../../../1/.env'), '/home/irvan/airaider/.env']) {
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
    const all = sheets(), pick = process.argv.slice(3);
    const chosen = pick.length ? all.filter(s => pick.includes(s[0])) : all;
    fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
    for (const [id, p] of chosen) fs.writeFileSync(path.join(here, 'prompts', `${id}.txt`), p);
    const jsonl = chosen.map(s => JSON.stringify(line(s))).join('\n') + '\n';
    fs.writeFileSync(path.join(here, 'batch.jsonl'), jsonl);
    console.log(chosen.length, 'sheets:', chosen.map(s => s[0]).join(' '));
    if (mode === 'submit') {
      KEY = keyOf();
      const fd = new FormData(); fd.append('purpose', 'batch'); fd.append('file', new Blob([jsonl], { type: 'application/jsonl' }), 'e0441.jsonl');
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
  } else if (mode) { console.error('usage: node gen.mjs dry | submit [sheet...] | poll'); process.exit(1); }
}
