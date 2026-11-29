// E-0416: the six missing relic Type icons (D-1136's nine Types; designer 2026-11-29: "pls generate images for the relic types too") on the
// Batch API, E-0415's pipeline: 2x2 transparent icon sheets, one request draws four. gpt-image-2.5-sunburst (D-0570), low, 1024x1024, PNG,
// background "transparent" (D-1103 point 283). The prompt is E-0415's icon prompt with E-0214's relic "Use" line and "distinct colours".
//   node gen.mjs dry      writes prompts/<sheet>.txt and batch.jsonl, no API call
//   node gen.mjs submit   uploads the JSONL and creates one batch; state in state.json
//   node gen.mjs poll     batch status; when done saves raw/<sheet>.png and each sheet's usage cost to cost.json
// Key: OPENAI_API_KEY read from the main checkout's .env (never printed, logged or written).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';

// [file (in public/img/relics; '#2' marks a second take, kept in samples/ only), what to draw]. Kept as they are: furniture (red velvet
// armchair), literature (blue book), decor (gold-framed painting); the new six take other colours and silhouettes.
const ICONS = [
  [['wearable', 'an empty hooded cloak of deep forest green wool, draped open on its own with no one inside, a round gold clasp at the collar'],
   ['metalwork', 'a bright steel sword crossed in front of a round steel shield with a copper rim and boss'],
   ['curio', 'a round glass alchemy flask of glowing violet liquid with rising bubbles and a cork stopper'],
   ['medicine', 'a squat white porcelain salve jar with its lid off showing pale mint-green salve, beside a sprig of green herb leaves']],
  [['food', 'a golden-brown roast chicken on an oval wooden platter with two orange carrots'],
   ['drink', 'a tall dark red wine bottle with a cork beside a silver goblet of red wine'],
   ['wearable#2', 'a long forest green hooded cloak hanging from a wooden peg, a gold clasp at its collar'],
   ['medicine#2', 'a brown leather healer\'s satchel with a rolled white bandage and a sprig of green herbs poking out']],
];
const iconPrompt = sheet => `Use: four separate game icons for a fantasy colony-management game: the kinds of relics (treasured objects) a building or a mercenary can hold. They are shown small (about 20 to 40 px) on an item slot, so each must read at a glance.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: a fully transparent background, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, distinct colours from the other icons, no ground, no tiny details, no text.
${sheet.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

export { ICONS };
/** Every sheet: [id, prompt]. Ids are fixed here (workflow-fixed-ids), never taken from API output. */
export const sheets = () => ICONS.map((s, i) => [`icons-${i + 1}`, iconPrompt(s)]);
const line = ([id, prompt]) => ({ custom_id: id, method: 'POST', url: '/v1/images/generations',
  body: { model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', background: 'transparent' } });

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
      const fd = new FormData(); fd.append('purpose', 'batch'); fd.append('file', new Blob([jsonl], { type: 'application/jsonl' }), 'e0416.jsonl');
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
