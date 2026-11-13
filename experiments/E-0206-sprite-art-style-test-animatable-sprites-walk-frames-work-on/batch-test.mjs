// E-0206 batch test (designer, 2026-11-13: "do test open ai batch api if it takes image calls"). The recipe's two calls through the
// Batch API (50% off, up to 24 h): one splash-and-faces generation and one sprite-sheet edit, each in its own batch (a batch has
// one endpoint). The edit's input is uploaded as a file and referenced by file_id (Batch takes JSON bodies, no multipart).
//   node batch-test.mjs submit <id> <draw> [ref.png]   -> uploads, creates two batches, writes raw/batch-<id>-<draw>.json
//   node batch-test.mjs poll <id> <draw>               -> prints status; when done, saves raw/batch-{splashfaces,sprites}-<id>-<draw>.png
// The edit's reference defaults to raw/final-splashfaces-<id>-s1.png (an accepted splash), so both batches can run at once.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, spritePrompt } from './prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', q = 'medium';
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const SPECS = { ...JSON.parse(fs.readFileSync(path.join(here, 'specs-final.json'), 'utf8')), ...JSON.parse(fs.readFileSync(path.join(here, 'specs-final-extra.json'), 'utf8')) };
const [mode, id, draw, refArg] = process.argv.slice(2);
if (!['submit', 'poll'].includes(mode) || !SPECS[id] || !draw) { console.error('usage: node batch-test.mjs <submit|poll> <id> <draw> [ref.png]'); process.exit(1); }
const stateFile = path.join(here, 'raw', `batch-${id}-${draw}.json`);
const api = async (p, init = {}) => {
  const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`${p} ${r.status} ${t.slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')}`);
  return t;
};
const upload = async (buf, name, type, purpose) => {
  const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name);
  return JSON.parse(await api('files', { method: 'POST', body: fd })).id;
};
const batch = async (endpoint, body, tag) => {
  const line = JSON.stringify({ custom_id: tag, method: 'POST', url: endpoint, body }) + '\n';
  const input = await upload(Buffer.from(line), tag + '.jsonl', 'application/jsonl', 'batch');
  return JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint, completion_window: '24h' }) })).id;
};
// The sync price (gen-final.mjs); the batch bill is expected at half of it.
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };

if (mode === 'submit') {
  const sp = SPECS[id], ref = path.join(here, 'raw', refArg ?? `final-splashfaces-${id}-s1.png`);
  const refId = await upload(fs.readFileSync(ref), path.basename(ref), 'image/png', 'vision');
  const tagS = `batch-splashfaces-${id}-${draw}`, tagP = `batch-sprites-${id}-${draw}`;
  const s = await batch('/v1/images/generations', { model: MODEL, prompt: splashFacesPrompt(sp), size: '1024x1024', quality: q, n: 1 }, tagS);
  const p = await batch('/v1/images/edits', { model: MODEL, prompt: spritePrompt(sp), size: '1280x1024', quality: q, images: [{ file_id: refId }] }, tagP);
  fs.writeFileSync(stateFile, JSON.stringify({ at: new Date().toISOString(), ref: path.basename(ref), refId, batches: { [tagS]: s, [tagP]: p } }, null, 1));
  console.log('submitted', s, p);
} else {
  const st = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  for (const [tag, bid] of Object.entries(st.batches)) {
    const b = JSON.parse(await api('batches/' + bid));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(tag, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min', b.usage ? 'usage ' + JSON.stringify(b.usage) : '');
    if (b.error_file_id) console.log('  errors:', (await api(`files/${b.error_file_id}/content`)).slice(0, 600));
    if (b.status !== 'completed' || !b.output_file_id || fs.existsSync(path.join(here, 'raw', tag + '.png'))) continue;
    const out = JSON.parse((await api(`files/${b.output_file_id}/content`)).trim().split('\n')[0]);
    const body = out.response?.body, u = body?.usage;
    if (!body?.data) { console.log('  no image:', JSON.stringify(out).slice(0, 400)); continue; }
    fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
    const cost = price(u);
    const log = JSON.parse(fs.readFileSync(path.join(here, 'cost.json'), 'utf8'));
    log.push({ at: new Date().toISOString(), tag, model: MODEL, quality: q, batch: bid, usage: u ?? null, syncPrice: +cost.toFixed(5), cost: +(cost / 2).toFixed(5), minutes: +mins.toFixed(1), ok: true });
    fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(log, null, 2));
    console.log('  saved', tag + '.png', 'out', u?.output_tokens, 'sync price $' + cost.toFixed(4), 'batch (half) $' + (cost / 2).toFixed(4));
  }
}
