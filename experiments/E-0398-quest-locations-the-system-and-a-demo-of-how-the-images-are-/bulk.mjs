// E-0398 version 34 (D-1103 point 242): every LOCATION's rooms and curio sheets drawn through the OpenAI Batch API (half price).
// The same prompts and settings as the approved slice (gen3.mjs): gpt-image-2.5-sunburst, medium; rooms 1824 x 1024 by text (generations);
// curio sheets 1536 x 1536, two curios a sheet in four quadrants, the sprites' style strip (E-0393 style-ref.png) as the input image
// (edits, by file_id), transparent. Requests go in batches of 50 (one endpoint a batch). Images land in bulk/<type>/<enemy>/raw/.
//   node bulk.mjs submit <type-slug>    -> writes prompts and sheets.json, uploads, creates the batches (bulk/<type>/batches.json)
//   node bulk.mjs poll [<type-slug>]    -> status; saves each finished batch's images, logs cost.json (half the sync price)
//   node bulk.mjs missing <type-slug>   -> lists the requests with no image (refused or failed), for a fix and a resubmit
//   node bulk.mjs resubmit <type-slug>  -> resubmits the missing requests with their (possibly edited) prompt files
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { roomPrompt, curioSheetPrompt, sheetHasCharacter } from './prompts3.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', CHUNK = 50;
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const STYLE_PNG = path.join(here, '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/style-ref.png');
const DONE = new Set(['wilderness/bandits', 'stronghold/vampires']); // drawn in the slice
const input = JSON.parse(fs.readFileSync(path.join(here, 'curios/input.json'), 'utf8'));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const price = (u) => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const api = async (p, init = {}) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
      if (!r.ok) { const t = await r.text(); throw new Error(`${p} ${r.status} ${t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')}`); }
      return init.raw ? Buffer.from(await r.arrayBuffer()) : await r.text();
    } catch (e) { if (i >= 3) throw e; await new Promise((res) => setTimeout(res, 5000 * (i + 1))); }
  }
};
const upload = async (buf, name, type, purpose) => {
  const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name);
  return JSON.parse(await api('files', { method: 'POST', body: fd })).id;
};
const stateOf = (t) => path.join(here, 'bulk', t, 'batches.json');
const readState = (t) => (fs.existsSync(stateOf(t)) ? JSON.parse(fs.readFileSync(stateOf(t), 'utf8')) : { batches: [] });
const saveState = (t, s) => { fs.mkdirSync(path.dirname(stateOf(t)), { recursive: true }); fs.writeFileSync(stateOf(t), JSON.stringify(s, null, 1)); };

// every request of a location type: { custom_id: "<enemy>|<image id>", endpoint, body }, its prompt saved beside the image
function requests(t, refId) {
  const type = Object.keys(input).find((k) => slug(k) === t), out = [];
  for (const inp of input[type]) {
    const e = slug(inp.enemy), f = path.join(here, 'curios/out', t, e + '.json');
    if (DONE.has(t + '/' + e) || !fs.existsSync(f)) continue;
    const loc = JSON.parse(fs.readFileSync(f, 'utf8')), raw = path.join(here, 'bulk', t, e, 'raw');
    fs.mkdirSync(raw, { recursive: true });
    const add = (id, endpoint, body) => {
      const pf = path.join(raw, id + '-prompt.txt');
      if (!fs.existsSync(pf)) fs.writeFileSync(pf, body.prompt); else body.prompt = fs.readFileSync(pf, 'utf8'); // an edited prompt wins
      out.push({ custom_id: `${e}|${id}`, endpoint, body, png: path.join(raw, id + '.png') });
    };
    loc.rooms.forEach((r, i) => add('room-' + slug(r.name), '/v1/images/generations',
      { model: MODEL, prompt: roomPrompt(loc, r, i === 0, inp.signs, inp.line, i), size: '1824x1024', quality: Q, n: 1, background: 'transparent', output_format: 'png' })); // point 283
    const pairs = [];
    for (let i = 0; i < loc.curios.length; i += 2) pairs.push([loc.curios[i], loc.curios[i + 1] || null]);
    fs.writeFileSync(path.join(raw, 'sheets.json'), JSON.stringify(pairs.map(([a, b]) => ({ id: 'sheet-' + slug(a.name), top: a.name, bottom: b ? b.name : null })), null, 1));
    // D-1103 point 243: the style strip goes only with a sheet that has a character (edits); a sheet of objects is text only (generations)
    for (const [a, b] of pairs) add('sheet-' + slug(a.name), sheetHasCharacter(a, b) ? '/v1/images/edits' : '/v1/images/generations',
      { model: MODEL, prompt: curioSheetPrompt(a, b, loc.locationType), size: '1536x1536', quality: Q, background: 'transparent', output_format: 'png',
        ...(sheetHasCharacter(a, b) ? { images: [{ file_id: refId }] } : {}) });
  }
  return out;
}

async function submit(t, onlyMissing) {
  const st = readState(t);
  if (!st.refId) { st.refId = await upload(fs.readFileSync(STYLE_PNG), 'style-ref.png', 'image/png', 'vision'); saveState(t, st); }
  const pending = new Set(st.batches.filter((b) => !b.saved).flatMap((b) => b.ids));
  let reqs = requests(t, st.refId).filter((r) => !fs.existsSync(r.png) && !pending.has(r.custom_id));
  if (!onlyMissing && st.batches.length) reqs = reqs.filter((r) => !st.batches.some((b) => b.ids.includes(r.custom_id)));
  for (const endpoint of ['/v1/images/generations', '/v1/images/edits']) {
    const mine = reqs.filter((r) => r.endpoint === endpoint);
    for (let i = 0; i < mine.length; i += CHUNK) {
      const part = mine.slice(i, i + CHUNK);
      const jsonl = part.map((r) => JSON.stringify({ custom_id: r.custom_id, method: 'POST', url: endpoint, body: r.body })).join('\n') + '\n';
      const fileId = await upload(Buffer.from(jsonl), `${t}-${i}.jsonl`, 'application/jsonl', 'batch');
      const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: fileId, endpoint, completion_window: '24h' }) }));
      st.batches.push({ id: b.id, endpoint, ids: part.map((r) => r.custom_id), at: new Date().toISOString(), saved: false });
      saveState(t, st);
      console.log('submitted', t, endpoint, part.length, b.id);
    }
  }
  if (!reqs.length) console.log(t, 'nothing to submit');
}

async function poll(t) {
  const st = readState(t); let open = 0;
  for (const bt of st.batches.filter((b) => !b.saved)) {
    const b = JSON.parse(await api('batches/' + bt.id));
    if (!['completed', 'failed', 'expired', 'cancelled'].includes(b.status)) { open++; console.log(t, bt.id, b.status, JSON.stringify(b.request_counts)); continue; }
    let saved = 0, failed = 0, cost = 0;
    if (b.output_file_id) {
      const text = (await api(`files/${b.output_file_id}/content`, { raw: true })).toString('utf8');
      const log = JSON.parse(fs.readFileSync(path.join(here, 'cost.json'), 'utf8'));
      for (const line of text.split('\n')) {
        if (!line.trim()) continue;
        const o = JSON.parse(line), [e, id] = o.custom_id.split('|'), body = o.response?.body;
        if (!body?.data) { failed++; fs.appendFileSync(path.join(here, 'bulk', t, 'errors.jsonl'), JSON.stringify({ custom_id: o.custom_id, batch: bt.id, error: body?.error ?? o.error ?? o.response?.status_code }) + '\n'); continue; }
        fs.writeFileSync(path.join(here, 'bulk', t, e, 'raw', id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
        const c = price(body.usage) / 2; cost += c; saved++;
        log.push({ at: new Date().toISOString(), round: 'bulk', tag: `${t}/${e}/${id}`, batch: bt.id, usage: body.usage ?? null, cost: +c.toFixed(5) });
      }
      fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(log, null, 1));
    }
    if (b.error_file_id) {
      const err = (await api(`files/${b.error_file_id}/content`, { raw: true })).toString('utf8');
      fs.appendFileSync(path.join(here, 'bulk', t, 'errors.jsonl'), err);
      failed += err.split('\n').filter(Boolean).length;
    }
    bt.saved = true; bt.status = b.status; bt.result = { saved, failed, cost: +cost.toFixed(4) }; saveState(t, st);
    console.log(t, bt.id, b.status, 'saved', saved, 'failed', failed, '$' + cost.toFixed(3));
  }
  return open;
}

function missing(t) {
  const st = readState(t), reqs = requests(t, st.refId || 'x').filter((r) => !fs.existsSync(r.png));
  const pending = new Set(st.batches.filter((b) => !b.saved).flatMap((b) => b.ids));
  const miss = reqs.filter((r) => !pending.has(r.custom_id));
  for (const r of miss) console.log(r.custom_id);
  console.log(t, 'missing', miss.length, 'pending', pending.size);
}

const [mode, t] = process.argv.slice(2);
const types = t ? [t] : Object.keys(input).map(slug).filter((x) => fs.existsSync(stateOf(x)));
if (mode === 'submit') await submit(t, false);
else if (mode === 'resubmit') await submit(t, true);
else if (mode === 'poll') { let open = 0; for (const x of types) open += await poll(x); console.log('open batches', open); }
else if (mode === 'missing') missing(t);
else console.error('usage: node bulk.mjs submit|poll|missing|resubmit <type-slug>');
