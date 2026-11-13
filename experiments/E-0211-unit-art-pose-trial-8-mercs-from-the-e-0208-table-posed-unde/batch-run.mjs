// E-0211 batch runner (D-0581: image work on the Batch API, half price). Built from E-0206 batch-test.mjs, for many mercs at once.
// Two steps, one endpoint per batch: the splash-and-faces generations, then the sprite-sheet edits that take each splash as reference.
//   node batch-run.mjs splash <run> [id ...]   -> one batch of splash+faces lines (default: every id in trial-specs.json)
//   node batch-run.mjs sheets <run> [id ...]   -> uploads raw/<run>/splash-<id>.png, one batch of sheet edits
//   node batch-run.mjs poll <run>              -> status of the run's batches; saves finished images to raw/<run>/ and costs to cost.json
//   node batch-run.mjs direct <run> [id ...]   -> no batch: each merc's splash then sheet, all mercs in parallel, full price. The designer,
//     2026-11-14: "dont use batch for this testing phase" (trials need answers in minutes; the 540-image set stays on batch, D-0581).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium';
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const SPECS = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(here, 'trial-specs.json'), 'utf8'))).filter(([k]) => !k.startsWith('_')));
const [mode, run, ...ids0] = process.argv.slice(2);
if (!['splash', 'sheets', 'poll', 'direct'].includes(mode) || !run) { console.error('usage: node batch-run.mjs <splash|sheets|poll> <run> [id ...]'); process.exit(1); }
const ids = ids0.length ? ids0 : Object.keys(SPECS);
for (const id of ids) if (!SPECS[id]) { console.error('unknown id', id); process.exit(1); }
const dir = path.join(here, 'raw', run); fs.mkdirSync(dir, { recursive: true });
const stateFile = path.join(dir, 'state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { batches: {} };
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 1));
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
const submit = async (endpoint, lines, tag) => {
  const input = await upload(Buffer.from(lines.map(l => JSON.stringify(l)).join('\n') + '\n'), tag + '.jsonl', 'application/jsonl', 'batch');
  const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint, completion_window: '24h' }) }));
  state.batches[tag] = { id: b.id, at: new Date().toISOString(), ids }; save();
  console.log('submitted', tag, b.id, ids.length, 'lines');
};
// Sync price from usage (gen-final.mjs rates); the batch bill is half.
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };

const logCost = (tag, u, factor) => {
  const f = path.join(here, 'cost.json'), log = JSON.parse(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '[]'), c = price(u) * factor;
  log.push({ at: new Date().toISOString(), run, tag, model: MODEL, quality: Q, direct: true, usage: u ?? null, cost: +c.toFixed(5) });
  fs.writeFileSync(f, JSON.stringify(log, null, 2)); return c;
};
const direct = async id => {
  const sp = SPECS[id], sPng = path.join(dir, `splash-${id}.png`);
  if (!fs.existsSync(sPng)) {
    const r = JSON.parse(await api('images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: splashFacesPrompt(sp), size: '1024x1024', quality: Q, n: 1 }) }));
    fs.writeFileSync(sPng, Buffer.from(r.data[0].b64_json, 'base64')); console.log('splash', id, '$' + logCost('splash-' + id, r.usage, 1).toFixed(4));
  }
  const fd = new FormData();
  const tmpl = process.env.POSED && sp.height_cm ? path.join(here, 'raw', `ptemplate-${id}-s0.5.png`) : process.env.TEMPLATE && sp.height_cm ? path.join(here, 'raw', `${process.env.STANDIN ? 'stemplate' : process.env.MANNEQUIN ? 'mtemplate' : 'template'}-${sp.height_cm}${process.env.TSCALE ? '-s' + process.env.TSCALE : ''}.png`) : null; // E-0211: the drawn empty sheet first
  fd.append('model', MODEL); fd.append('prompt', spritePrompt(sp, { tape: !!process.env.TAPE, template: !!tmpl, line: !!process.env.LINE, pct: !!process.env.PCT, strip: !!process.env.STRIP, mannequin: !!process.env.MANNEQUIN, standin: !!(process.env.STANDIN || process.env.POSED) }));
  if (tmpl) fd.append('image[]', new Blob([fs.readFileSync(tmpl)], { type: 'image/png' }), 'template.png');
  // keep exactly what the model got next to its output (designer: "put the images you send to the ai in the same folder")
  if (tmpl) fs.copyFileSync(tmpl, path.join(dir, `input-${id}-1-template.png`)); fd.append('size', '1280x1024'); fd.append('quality', Q);
  const strip = process.env.STRIP && sp.height_cm ? path.join(here, 'raw', `ref-${id}-${sp.height_cm}.png`) : null; // E-0211: splash + faces + guide strip
  fd.append('image[]', new Blob([fs.readFileSync(strip ?? sPng)], { type: 'image/png' }), 'splash.png');
  fs.copyFileSync(strip ?? sPng, path.join(dir, `input-${id}-${tmpl ? 2 : 1}-reference.png`));
  fs.writeFileSync(path.join(dir, `input-${id}-prompt.txt`), fd.get('prompt'));
  const r = JSON.parse(await api('images/edits', { method: 'POST', body: fd }));
  fs.writeFileSync(path.join(dir, `sheet-${id}.png`), Buffer.from(r.data[0].b64_json, 'base64')); console.log('sheet', id, '$' + logCost('sheet-' + id, r.usage, 1).toFixed(4));
};
if (mode === 'direct') {
  const res = await Promise.allSettled(ids.map(direct));
  res.forEach((x, i) => { if (x.status === 'rejected') console.log('FAILED', ids[i], String(x.reason).slice(0, 300)); });
} else if (mode === 'splash') {
  await submit('/v1/images/generations', ids.map(id => ({ custom_id: 'splash-' + id, method: 'POST', url: '/v1/images/generations', body: { model: MODEL, prompt: splashFacesPrompt(SPECS[id]), size: '1024x1024', quality: Q, n: 1 } })), `splash-${run}-${Date.now()}`);
} else if (mode === 'sheets') {
  const lines = [];
  for (const id of ids) {
    const ref = path.join(dir, `splash-${id}.png`);
    if (!fs.existsSync(ref)) { console.error('no splash yet for', id); process.exit(1); }
    const fid = await upload(fs.readFileSync(ref), path.basename(ref), 'image/png', 'vision');
    lines.push({ custom_id: 'sheet-' + id, method: 'POST', url: '/v1/images/edits', body: { model: MODEL, prompt: spritePrompt(SPECS[id], { tape: !!process.env.TAPE }), size: '1280x1024', quality: Q, images: [{ file_id: fid }] } });
  }
  await submit('/v1/images/edits', lines, `sheets-${run}-${Date.now()}`);
} else {
  const log = JSON.parse(fs.existsSync(path.join(here, 'cost.json')) ? fs.readFileSync(path.join(here, 'cost.json'), 'utf8') : '[]');
  for (const [tag, rec] of Object.entries(state.batches)) {
    const b = JSON.parse(await api('batches/' + rec.id));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(tag, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
    if (b.error_file_id) console.log('  errors:', (await api(`files/${b.error_file_id}/content`)).slice(0, 800));
    if (b.status !== 'completed' || !b.output_file_id || rec.saved) continue;
    for (const line of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
      const out = JSON.parse(line), body = out.response?.body, u = body?.usage;
      if (!body?.data) { console.log('  no image', out.custom_id, JSON.stringify(out.response?.body?.error ?? out.error ?? '').slice(0, 300)); continue; }
      fs.writeFileSync(path.join(dir, out.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
      const cost = price(u);
      log.push({ at: new Date().toISOString(), run, tag: out.custom_id, model: MODEL, quality: Q, batch: rec.id, usage: u ?? null, syncPrice: +cost.toFixed(5), cost: +(cost / 2).toFixed(5), minutes: +mins.toFixed(1) });
      console.log('  saved', out.custom_id, 'batch $' + (cost / 2).toFixed(4));
    }
    rec.saved = true; save();
  }
  fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(log, null, 2));
  const total = log.filter(l => l.run === run).reduce((s, l) => s + l.cost, 0);
  console.log(`run ${run} total so far $${total.toFixed(4)}`);
}
