// E-0388 image runner: E-0213 run.mjs on the foe sheet (foe-prompt.mjs, make-template.py, specs.json). gpt-image-2.5-sunburst, medium.
// Two sheet paths: sprite-only (one edit, the template the only input image; the game's path) and, with SPLASH=1, the mercs' two calls
// (a splash, then the edit with the template and the splash), for the five-type comparison.
//   node run.mjs direct <run> <id ...>          -> no batch, full price (the trial; D-0587)
//   node run.mjs splash <run> <id ...|all>      -> Batch API: splash + faces generations
//   node run.mjs sheets <run> <id ...|all>      -> Batch API: sheet edits (SPLASH=1: needs raw/<run>/<id>-splash.png)
//   node run.mjs poll <run>                     -> status; saves finished images to raw/<run>/ and costs to cost.json
//   node run.mjs prompts <id>                   -> print the rendered prompts
// STYLE=1 adds style-ref.png (four cut merc idle frames) as the last input image.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { splashPrompt, sheetPrompt } from './foe-prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', WITH = !!process.env.SPLASH, STYLE = !!process.env.STYLE;
const STYLE_PNG = path.join(here, 'style-ref.png');
const SPECS = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(here, 'specs.json'), 'utf8'))).filter(([k]) => !k.startsWith('_')));
const [mode, run, ...ids0] = process.argv.slice(2);
if (mode === 'prompts') {
  const sp = SPECS[run];
  for (const [n, t] of [['splash', splashPrompt(sp)], ['sheet (sprite-only)', sheetPrompt(sp)], ['sheet (with splash)', sheetPrompt(sp, { splash: true })]]) console.log(`== ${n}: ${t.split(/\s+/).length} words\n${t}\n`);
  process.exit(0);
}
if (!['splash', 'sheets', 'poll', 'direct'].includes(mode) || !run) { console.error('usage: node run.mjs <direct|splash|sheets|poll|prompts> <run> [id ...|all]'); process.exit(1); }
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const ids = ids0[0] === 'all' ? Object.keys(SPECS) : ids0;
for (const id of ids) if (!SPECS[id]) { console.error('unknown id', id); process.exit(1); }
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
const template = cm => {
  const f = path.join(here, 'templates', `t-${cm}.png`);
  if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); execFileSync('python3', [path.join(here, 'make-template.py'), String(cm), f]); }
  return f;
};
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const costFile = path.join(here, 'cost.json');
const logCost = entry => { const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]'); log.push(entry); fs.writeFileSync(costFile, JSON.stringify(log, null, 1)); };
const prompt = sp => sheetPrompt(sp, { splash: WITH, style: STYLE });
const keepInputs = (id, sp) => { fs.copyFileSync(template(sp.height_cm), path.join(dir, `${id}-input-1-template.png`)); fs.writeFileSync(path.join(dir, `${id}-input-prompt.txt`), prompt(sp)); };
const direct = async id => {
  const sp = SPECS[id], sPng = path.join(dir, `${id}-splash.png`);
  if (WITH && !fs.existsSync(sPng)) {
    const r = JSON.parse(await api('images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: splashPrompt(sp), size: '1024x1024', quality: Q, n: 1 }) }));
    fs.writeFileSync(sPng, Buffer.from(r.data[0].b64_json, 'base64'));
    logCost({ at: new Date().toISOString(), run, tag: id + '-splash', quality: Q, direct: true, usage: r.usage ?? null, cost: +price(r.usage).toFixed(5) });
    console.log('splash', id, '$' + price(r.usage).toFixed(4));
  }
  const fd = new FormData();
  fd.append('model', MODEL); fd.append('prompt', prompt(sp)); fd.append('size', '1280x1024'); fd.append('quality', Q);
  fd.append('image[]', new Blob([fs.readFileSync(template(sp.height_cm))], { type: 'image/png' }), 'template.png');
  if (WITH) fd.append('image[]', new Blob([fs.readFileSync(sPng)], { type: 'image/png' }), 'splash.png');
  if (STYLE) fd.append('image[]', new Blob([fs.readFileSync(STYLE_PNG)], { type: 'image/png' }), 'style.png');
  keepInputs(id, sp);
  const r = JSON.parse(await api('images/edits', { method: 'POST', body: fd }));
  fs.writeFileSync(path.join(dir, `${id}-sheet.png`), Buffer.from(r.data[0].b64_json, 'base64'));
  logCost({ at: new Date().toISOString(), run, tag: id + '-sheet', quality: Q, direct: true, usage: r.usage ?? null, cost: +price(r.usage).toFixed(5) });
  console.log('sheet', id, '$' + price(r.usage).toFixed(4));
};
const submit = async (endpoint, lines, tag) => {
  const input = await upload(Buffer.from(lines.map(l => JSON.stringify(l)).join('\n') + '\n'), tag + '.jsonl', 'application/jsonl', 'batch');
  const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint, completion_window: '24h' }) }));
  state.batches[tag] = { id: b.id, at: new Date().toISOString(), n: lines.length }; save();
  console.log('submitted', tag, b.id, lines.length, 'lines');
};
if (mode === 'direct') {
  const res = await Promise.allSettled(ids.map(direct));
  res.forEach((x, i) => { if (x.status === 'rejected') console.log('FAILED', ids[i], String(x.reason).slice(0, 300)); });
} else if (mode === 'splash') {
  const todo = ids.filter(id => !fs.existsSync(path.join(dir, `${id}-splash.png`)));
  if (todo.length) await submit('/v1/images/generations', todo.map(id => ({ custom_id: `${id}-splash`, method: 'POST', url: '/v1/images/generations', body: { model: MODEL, prompt: splashPrompt(SPECS[id]), size: '1024x1024', quality: Q, n: 1 } })), `splash-${run}-${Date.now()}`);
} else if (mode === 'sheets') {
  const todo = ids.filter(id => !fs.existsSync(path.join(dir, `${id}-sheet.png`)));
  state.files ??= {};
  const fileId = async (p, name) => (state.files[p] ??= await upload(fs.readFileSync(p), name, 'image/png', 'vision'), save(), state.files[p]);
  const lines = [];
  for (const id of todo) {
    const sp = SPECS[id], sPng = path.join(dir, `${id}-splash.png`);
    if (WITH && !fs.existsSync(sPng)) { console.error('no splash yet for', id); continue; }
    const images = [{ file_id: await fileId(template(sp.height_cm), `t-${sp.height_cm}.png`) }];
    if (WITH) images.push({ file_id: await fileId(sPng, path.basename(sPng)) });
    if (STYLE) images.push({ file_id: await fileId(STYLE_PNG, 'style-ref.png') });
    keepInputs(id, sp);
    lines.push({ custom_id: `${id}-sheet`, method: 'POST', url: '/v1/images/edits', body: { model: MODEL, prompt: prompt(sp), size: '1280x1024', quality: Q, images } });
  }
  if (lines.length) await submit('/v1/images/edits', lines, `sheets-${run}-${Date.now()}`);
} else {
  for (const [tag, rec] of Object.entries(state.batches)) {
    if (rec.saved) { console.log(tag, 'saved'); continue; }
    const b = JSON.parse(await api('batches/' + rec.id));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(tag, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
    if (b.error_file_id && !rec.errorsShown) { console.log('  errors:', (await api(`files/${b.error_file_id}/content`)).slice(0, 1500)); rec.errorsShown = true; save(); }
    if (!['completed', 'expired', 'cancelled', 'failed'].includes(b.status)) continue;
    if (!b.output_file_id) { rec.saved = true; save(); console.log('  no output', JSON.stringify(b.errors ?? '').slice(0, 400)); continue; }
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
  console.log(`run ${run} $${log.filter(l => l.run === run).reduce((s, l) => s + l.cost, 0).toFixed(4)}; all runs $${log.reduce((s, l) => s + l.cost, 0).toFixed(4)}`);
}
