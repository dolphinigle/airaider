// E-0354 copy of the E-0213 image runner (templates from E-0213) for the full set: E-0211 batch-run.mjs generalised to the 540 specs in specs/<race>-<gender>.json.
// A merc's id is "<race>-<gender>/<key>" (the E-0208 table row); its files are named "<race>-<gender>__<key>".
// Sheet calls send two images, as in E-0211 run t2 (POSED): the half-size stand-in height template for the merc's height_cm
// (templates/t-<cm>.png, make-template.py) and the merc's splash.
//   node run.mjs direct <run> <id ...>          -> no batch, full price, each splash then sheet (trials, D-0587)
//   node run.mjs splash <run> <id ...|all>      -> Batch API: splash+faces generations (D-0587: full set runs on batch, half price)
//   node run.mjs sheets <run> <id ...|all>      -> Batch API: sheet edits; needs raw/<run>/<file>-splash.png for each id
//   node run.mjs poll <run>                     -> status; saves finished images to raw/<run>/ and costs to cost.json
// SPECS=<file.json> reads specs from one file (an object id -> spec) instead of specs/*.json, for test variants.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = process.env.QUALITY || 'medium'; // QUALITY=high for a one-off the designer asks for
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const loadSpecs = () => {
  if (process.env.SPECS) return JSON.parse(fs.readFileSync(path.resolve(process.env.SPECS), 'utf8'));
  const out = {}, d = path.join(here, 'specs');
  for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json')).sort()) {
    const t = f.replace('.json', '');
    for (const [k, sp] of Object.entries(JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')))) if (!k.startsWith('_')) out[`${t}/${k}`] = sp;
  }
  return out;
};
const SPECS = loadSpecs();
const [mode, run, ...ids0] = process.argv.slice(2);
if (!['splash', 'sheets', 'poll', 'direct'].includes(mode) || !run) { console.error('usage: node run.mjs <direct|splash|sheets|poll> <run> [id ...|all]'); process.exit(1); }
const ids = ids0[0] === 'all' ? Object.keys(SPECS) : ids0;
for (const id of ids) if (!SPECS[id]) { console.error('unknown id', id); process.exit(1); }
const file = id => id.replace('/', '__');
const dir = path.join(here, 'raw', run); fs.mkdirSync(dir, { recursive: true });
const stateFile = path.join(dir, 'state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { batches: {} };
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 1));
const api = async (p, init = {}) => {
  for (let tries = 0; ; tries++) {
    const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
    const t = await r.text();
    if (r.ok) return t;
    if ((r.status === 429 || r.status >= 500) && tries < 4) { await new Promise(res => setTimeout(res, 5000 * (tries + 1))); continue; }
    throw new Error(`${p} ${r.status} ${t.slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')}`);
  }
};
const upload = async (buf, name, type, purpose) => {
  const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name);
  return JSON.parse(await api('files', { method: 'POST', body: fd })).id;
};
// The stand-in height template for a height (E-0211 make-pose-template2.py, half size); one per cm, built once.
const template = cm => {
  const f = path.join(here, '../E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/templates', `t-${cm}-clear.png`);
  if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); execFileSync('python3', [path.join(here, '../E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/make-template.py'), String(cm), f]); }
  return f;
};
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const costFile = path.join(here, 'cost.json');
const logCost = (entry) => { const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]'); log.push(entry); fs.writeFileSync(costFile, JSON.stringify(log, null, 1)); };
const SHEET_OPTS = { template: true, standin: true };
const sheetPrompt = sp => spritePrompt(sp, SHEET_OPTS);
const keepInputs = (id, sp, sPng) => { // designer: "put the images you send to the ai in the same folder"
  fs.copyFileSync(template(sp.height_cm), path.join(dir, `${file(id)}-input-1-template.png`));
  fs.writeFileSync(path.join(dir, `${file(id)}-input-prompt.txt`), sheetPrompt(sp));
};
const direct = async id => {
  const sp = SPECS[id], sPng = path.join(dir, `${file(id)}-splash.png`);
  if (!fs.existsSync(sPng)) {
    const r = JSON.parse(await api('images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: splashFacesPrompt(sp), size: '1024x1024', quality: Q, n: 1, background: 'transparent', output_format: 'png' }) }));
    fs.writeFileSync(sPng, Buffer.from(r.data[0].b64_json, 'base64'));
    logCost({ at: new Date().toISOString(), run, tag: 'splash-' + id, quality: Q, direct: true, usage: r.usage ?? null, cost: +price(r.usage).toFixed(5) });
    console.log('splash', id, '$' + price(r.usage).toFixed(4));
  }
  if (process.env.SPLASH_ONLY) return;
  const fd = new FormData();
  fd.append('model', MODEL); fd.append('prompt', sheetPrompt(sp)); fd.append('size', '1280x1024'); fd.append('quality', Q); fd.append('background', 'transparent'); fd.append('output_format', 'png');
  fd.append('image[]', new Blob([fs.readFileSync(template(sp.height_cm))], { type: 'image/png' }), 'template.png');
  fd.append('image[]', new Blob([fs.readFileSync(sPng)], { type: 'image/png' }), 'splash.png');
  keepInputs(id, sp, sPng);
  const r = JSON.parse(await api('images/edits', { method: 'POST', body: fd }));
  fs.writeFileSync(path.join(dir, `${file(id)}-sheet.png`), Buffer.from(r.data[0].b64_json, 'base64'));
  logCost({ at: new Date().toISOString(), run, tag: 'sheet-' + id, quality: Q, direct: true, usage: r.usage ?? null, cost: +price(r.usage).toFixed(5) });
  console.log('sheet', id, '$' + price(r.usage).toFixed(4));
};
// One batch per call; big sets are split so each input file stays well under the Batch API's limits.
const submit = async (endpoint, lines, tag) => {
  const input = await upload(Buffer.from(lines.map(l => JSON.stringify(l)).join('\n') + '\n'), tag + '.jsonl', 'application/jsonl', 'batch');
  const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint, completion_window: '24h' }) }));
  state.batches[tag] = { id: b.id, at: new Date().toISOString(), n: lines.length }; save();
  console.log('submitted', tag, b.id, lines.length, 'lines');
};
const CHUNK = +(process.env.CHUNK || 100);
if (mode === 'direct') {
  const res = await Promise.allSettled(ids.map(direct));
  res.forEach((x, i) => { if (x.status === 'rejected') console.log('FAILED', ids[i], String(x.reason).slice(0, 300)); });
} else if (mode === 'splash') {
  const todo = ids.filter(id => !fs.existsSync(path.join(dir, `${file(id)}-splash.png`)));
  for (let i = 0; i < todo.length; i += CHUNK) {
    const part = todo.slice(i, i + CHUNK);
    await submit('/v1/images/generations', part.map(id => ({ custom_id: `${file(id)}-splash`, method: 'POST', url: '/v1/images/generations', body: { model: MODEL, prompt: splashFacesPrompt(SPECS[id]), size: '1024x1024', quality: Q, n: 1, background: 'transparent', output_format: 'png' } })), `splash-${run}-${i / CHUNK}-${Date.now()}`);
  }
} else if (mode === 'sheets') {
  const todo = ids.filter(id => !fs.existsSync(path.join(dir, `${file(id)}-sheet.png`)));
  state.files ??= {};
  const fileId = async (p, name) => (state.files[p] ??= await upload(fs.readFileSync(p), name, 'image/png', 'vision'), save(), state.files[p]);
  for (let i = 0; i < todo.length; i += CHUNK) {
    const lines = [];
    for (const id of todo.slice(i, i + CHUNK)) {
      const sp = SPECS[id], sPng = path.join(dir, `${file(id)}-splash.png`);
      if (!fs.existsSync(sPng)) { console.error('no splash yet for', id); continue; }
      const t = await fileId(template(sp.height_cm), `t-${sp.height_cm}.png`), s = await fileId(sPng, path.basename(sPng));
      keepInputs(id, sp, sPng);
      lines.push({ custom_id: `${file(id)}-sheet`, method: 'POST', url: '/v1/images/edits', body: { model: MODEL, prompt: sheetPrompt(sp), size: '1280x1024', quality: Q, background: 'transparent', output_format: 'png', images: [{ file_id: t }, { file_id: s }] } });
    }
    if (lines.length) await submit('/v1/images/edits', lines, `sheets-${run}-${i / CHUNK}-${Date.now()}`);
  }
} else {
  for (const [tag, rec] of Object.entries(state.batches)) {
    if (rec.saved) { console.log(tag, 'saved'); continue; }
    const b = JSON.parse(await api('batches/' + rec.id));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(tag, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
    if (b.error_file_id && !rec.errorsShown) { console.log('  errors:', (await api(`files/${b.error_file_id}/content`)).slice(0, 1500)); }
    if (!['completed', 'expired', 'cancelled'].includes(b.status) || !b.output_file_id) continue;
    const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
    for (const line of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
      const out = JSON.parse(line), body = out.response?.body, u = body?.usage;
      if (!body?.data) { console.log('  no image', out.custom_id, JSON.stringify(body?.error ?? out.error ?? '').slice(0, 300)); continue; }
      fs.writeFileSync(path.join(dir, out.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
      log.push({ at: new Date().toISOString(), run, tag: out.custom_id, quality: Q, batch: rec.id, usage: u ?? null, syncPrice: +price(u).toFixed(5), cost: +(price(u) / 2).toFixed(5) });
    }
    fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
    rec.saved = true; save(); console.log('  saved', tag);
  }
  const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
  console.log(`run ${run} total so far $${log.filter(l => l.run === run).reduce((s, l) => s + l.cost, 0).toFixed(4)}`);
}
