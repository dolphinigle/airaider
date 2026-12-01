// E-0430 (D-1206, D-1103 point 850): the full mercenary set on the OpenAI Batch API (half price), medium only, E-0428's templates.
// Stage 1: 92 room sheets (generations, opaque), 13 panoramas, 4 decoration sheets and the empty slots (edits, ref/style.png, transparent).
// Stage 2: 48 chibi sheets (edits, each building's room sheet attached at 1536 wide), once its room sheet is in.
// The hard cap (D-1206, point 850: $3.50) is checked before every submit against spent + the pending requests' estimate.
//   node full.mjs dry [id]            list requests (or print one prompt)
//   node full.mjs submit 1|2          submit a stage (skips what has an image or is pending)
//   node full.mjs poll                save finished batches' images, log cost
//   node full.mjs redo <id> [...]     resubmit named requests (a re-roll: moves the old png to raw/old/)
//   node full.mjs cost                spent so far
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, MERC, DECOR, MODEL, QUALITY } from '../E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin/art.mjs';
import { BUILDINGS, BIOMES, DECOR_MORE, slug, placeRow } from './data.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const CAP = 3.50, CHUNK = 40;
// measured medium costs at half (E-0428 round 5; edits add the image input): the estimate before a submit
const EST = { room: 0.020, pano: 0.020, decor: 0.014, open: 0.016, chibi: 0.012 };
const STYLE_PNG = path.join(here, '../E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin/ref/style.png');
const RAW = path.join(here, 'raw'), REF = path.join(here, 'ref'), STATE = path.join(here, 'batches.json'), COST = path.join(here, 'cost.json');
for (const d of [RAW, REF, path.join(here, 'prompts'), path.join(RAW, 'old')]) fs.mkdirSync(d, { recursive: true });
const KEY = (process.env.OPENAI_API_KEY || fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1] || '').trim().replace(/^["']|["']$/g, '');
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
const readJ = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);
const state = () => readJ(STATE, { refs: {}, batches: [] });
const spent = () => readJ(COST, []).reduce((a, c) => a + (c.cost || 0), 0);

// every request: { id, stage, kind, endpoint, body(prompt, size...), ref (a local png to attach) }
function requests() {
  const out = [], gen = (id, kind, prompt, size, extra = {}) => out.push({ id, stage: 1, kind, endpoint: '/v1/images/generations', body: { model: MODEL, prompt, size, quality: QUALITY, n: 1, output_format: 'png', ...extra } });
  const edit = (id, stage, kind, prompt, size, ref, extra = {}) => out.push({ id, stage, kind, endpoint: '/v1/images/edits', ref, body: { model: MODEL, prompt, size, quality: QUALITY, n: 1, output_format: 'png', ...extra } });
  for (const b of BUILDINGS) for (const place of b.places) gen(`room-${slug(b.key)}-${place}`, 'room', T.room(MERC, placeRow(b, place)), '3072x2592');
  for (const [k, region] of Object.entries(BIOMES)) edit(`pano-${k}`, 1, 'pano', T.pano({ ...MERC, region }), '3840x2048', STYLE_PNG, { background: 'transparent' });
  const all = [...DECOR, ...DECOR_MORE];
  for (let i = 0; i < all.length; i += 12) edit(`decor-${i / 12 + 1}`, 1, 'decor', T.decor(MERC, all.slice(i, i + 12)), '1536x1024', STYLE_PNG, { background: 'transparent' });
  edit('open', 1, 'open', T.open(MERC), '1536x1728', STYLE_PNG, { background: 'transparent' });
  for (const b of BUILDINGS) { const place = b.places[0]; edit(`chibi-${slug(b.key)}`, 2, 'chibi', T.chibi(MERC, placeRow(b, place)), '1536x1024', path.join(REF, `room-${slug(b.key)}-${place}.png`)); }
  for (const r of out) { // an edited prompt file wins (a fix before a re-roll)
    const pf = path.join(here, 'prompts', r.id + '.txt');
    if (fs.existsSync(pf)) r.body.prompt = fs.readFileSync(pf, 'utf8'); else fs.writeFileSync(pf, r.body.prompt);
  }
  return out;
}

// the chibi call's reference: the room sheet scaled to 1536 wide (E-0428 ref.py), made with python PIL
import { execFileSync } from 'node:child_process';
function makeRef(id) {
  const src = path.join(RAW, id + '.png'), dst = path.join(REF, id + '.png');
  if (!fs.existsSync(dst)) execFileSync('python3', ['-c', `from PIL import Image; im=Image.open(${JSON.stringify(src)}).convert('RGBA'); w,h=im.size; im.resize((1536, round(h*1536/w)), Image.LANCZOS).save(${JSON.stringify(dst)})`]);
  return dst;
}

async function submit(reqs) {
  const st = state(), pending = new Set(st.batches.filter((b) => !b.saved).flatMap((b) => b.ids));
  reqs = reqs.filter((r) => !pending.has(r.id));
  const est = reqs.reduce((a, r) => a + EST[r.kind], 0), pend = st.batches.filter((b) => !b.saved).reduce((a, b) => a + (b.est || 0), 0);
  console.log(`requests ${reqs.length}, estimate $${est.toFixed(2)}; spent $${spent().toFixed(3)}, pending est $${pend.toFixed(2)}, cap $${CAP}`);
  if (spent() + pend + est > CAP) { console.error('over the cap: not submitted'); process.exit(1); }
  for (const endpoint of ['/v1/images/generations', '/v1/images/edits']) {
    const mine = reqs.filter((r) => r.endpoint === endpoint);
    for (let i = 0; i < mine.length; i += CHUNK) {
      const part = mine.slice(i, i + CHUNK), lines = [];
      for (const r of part) {
        if (r.ref) {
          if (!st.refs[r.ref]) { st.refs[r.ref] = await upload(fs.readFileSync(r.ref), path.basename(r.ref), 'image/png', 'vision'); fs.writeFileSync(STATE, JSON.stringify(st, null, 1)); }
          r.body.images = [{ file_id: st.refs[r.ref] }];
        }
        lines.push(JSON.stringify({ custom_id: r.id, method: 'POST', url: endpoint, body: r.body }));
      }
      const fileId = await upload(Buffer.from(lines.join('\n') + '\n'), `e0429-${i}.jsonl`, 'application/jsonl', 'batch');
      const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: fileId, endpoint, completion_window: '24h' }) }));
      st.batches.push({ id: b.id, endpoint, ids: part.map((r) => r.id), est: +part.reduce((a, r) => a + EST[r.kind], 0).toFixed(3), at: new Date().toISOString(), saved: false });
      fs.writeFileSync(STATE, JSON.stringify(st, null, 1));
      console.log('submitted', endpoint, part.length, b.id);
    }
  }
}

async function poll() {
  const st = state(); let open = 0;
  for (const bt of st.batches.filter((b) => !b.saved)) {
    const b = JSON.parse(await api('batches/' + bt.id));
    if (!['completed', 'failed', 'expired', 'cancelled'].includes(b.status)) { open++; console.log(bt.id, b.status, JSON.stringify(b.request_counts)); continue; }
    let saved = 0, failed = 0, cost = 0;
    const log = readJ(COST, []);
    if (b.output_file_id) {
      const buf = await api(`files/${b.output_file_id}/content`, { raw: true }); // 40 room sheets pass 512 MB: split the Buffer, one line at a time
      for (let s = 0; s < buf.length;) {
        let e = buf.indexOf(10, s); if (e < 0) e = buf.length;
        const line = buf.subarray(s, e).toString('utf8'); s = e + 1;
        if (!line.trim()) continue;
        const o = JSON.parse(line), body = o.response?.body;
        if (!body?.data) { failed++; fs.appendFileSync(path.join(here, 'errors.jsonl'), JSON.stringify({ id: o.custom_id, batch: bt.id, error: body?.error ?? o.error ?? o.response?.status_code }) + '\n'); continue; }
        fs.writeFileSync(path.join(RAW, o.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
        const c = price(body.usage) / 2; cost += c; saved++;
        log.push({ at: new Date().toISOString(), id: o.custom_id, batch: bt.id, usage: body.usage ?? null, cost: +c.toFixed(5) });
      }
    }
    if (b.error_file_id) {
      const err = (await api(`files/${b.error_file_id}/content`, { raw: true })).toString('utf8');
      fs.appendFileSync(path.join(here, 'errors.jsonl'), err); failed += err.split('\n').filter(Boolean).length;
    }
    fs.writeFileSync(COST, JSON.stringify(log, null, 1));
    bt.saved = true; bt.status = b.status; bt.result = { saved, failed, cost: +cost.toFixed(4) }; fs.writeFileSync(STATE, JSON.stringify(st, null, 1));
    console.log(bt.id, b.status, 'saved', saved, 'failed', failed, '$' + cost.toFixed(3));
  }
  console.log('open batches', open, 'spent $' + spent().toFixed(3));
}

const [mode, ...rest] = process.argv.slice(2);
const has = (id) => fs.existsSync(path.join(RAW, id + '.png'));
if (mode === 'dry') {
  const all = requests();
  if (rest[0]) { const r = all.find((x) => x.id === rest[0]); console.log(r.body.prompt); }
  else { for (const r of all) console.log(r.stage, r.id, r.body.size, r.ref ? path.basename(r.ref) : ''); console.log(all.length, 'requests, est $' + all.reduce((a, r) => a + EST[r.kind], 0).toFixed(2)); }
} else if (mode === 'submit') {
  const stage = +rest[0], all = requests().filter((r) => r.stage === stage && !has(r.id));
  // stage 2 goes out in parts: a chibi sheet is submitted once its room sheet is in (the rest wait for the next submit)
  const ready = all.filter((r) => stage !== 2 || has(path.basename(r.ref, '.png')));
  if (stage === 2) { for (const r of ready) makeRef(path.basename(r.ref, '.png')); console.log('waiting for their room sheet:', all.length - ready.length); }
  await submit(ready);
} else if (mode === 'redo') {
  const all = requests().filter((r) => rest.includes(r.id));
  for (const r of all) if (has(r.id)) fs.renameSync(path.join(RAW, r.id + '.png'), path.join(RAW, 'old', `${r.id}-${Date.now()}.png`));
  for (const r of all) if (r.stage === 2) { const src = path.basename(r.ref, '.png'); fs.rmSync(path.join(REF, src + '.png'), { force: true }); makeRef(src); }
  await submit(all);
} else if (mode === 'poll') await poll();
else if (mode === 'rows') { // check.py's labels
  const o = {};
  for (const b of BUILDINGS) { for (const pl of b.places) o[`room-${slug(b.key)}-${pl}`] = { room: `${b.short.replace(/^the /, '')}, ${pl} ground`, cloth: b.cloth }; o[`chibi-${slug(b.key)}`] = { room: b.short.replace(/^the /, ''), cloth: b.cloth }; }
  for (const k of Object.keys(BIOMES)) o[`pano-${k}`] = { room: k + ': ' + BIOMES[k].land.split(':')[0], cloth: '' };
  fs.writeFileSync(path.join(here, 'rows.json'), JSON.stringify(o, null, 1)); console.log(Object.keys(o).length, 'rows');
}
else if (mode === 'cost') console.log('spent $' + spent().toFixed(3), 'of cap $' + CAP);
else console.error('usage: node full.mjs dry|submit 1|2|poll|redo <id>...|cost');
