// E-0403 the normal foes' sheets on the Batch API (D-1103 point 307: "make the images with batch API for the NON BOSS enemies ... no need
// to reroll"). One sheet per normal row (352), E-0401's sheet builder (fixed by the samples' cold read), gpt-image-2.5-sunburst medium,
// transparent, the template and the mercs' style strip as input images. One batch per type, so one type's error never stops the rest.
//   node run.mjs prompts [slug ...]     writes sheets/<run>/prompts/<id>.txt and runs the prompt checks (no API)
//   node run.mjs submit <run> [slug ...] submits the types not yet sent
//   node run.mjs poll <run>              saves finished sheets to raw/<run>/<id>-sheet.png, costs to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const E401 = dir('E-0401'), E93 = dir('E-0393');
const { sheetPrompt, lineCm } = await import(path.join(E401, 'prompt.mjs'));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', STYLE_PNG = path.join(E93, 'style-ref.png');
const SLUGS = fs.readdirSync(path.join(here, 'table')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();

// A row's personality reaches the prompt as traits only (E-0401: a habit adds a beat or a creature): the first clause, kept only when every
// comma item is one or two words, up to the first longer one ("patient, quick, never lets go" gives "patient, quick"); a habit alone is left out.
const traits = p => { const out = []; for (const x of (p ?? '').split(';')[0].split(',')) { const w = x.trim(); if (!w || w.split(/\s+/).length > 2) break; out.push(w); } return out.length >= 2 ? out.join(', ') : ''; };
// A natural weapon is fought with, not carried (E-0393's gearLine reads "its own").
const ownGear = r => (/^natural/i.test(r.item ?? '') && /^(its|her|his) (?!own\b)/i.test(r.gear) ? r.gear.replace(/^(its|her|his) /i, '$1 own ') : r.gear);
export function specOf(slug, i) {
  const r = JSON.parse(fs.readFileSync(path.join(here, 'table', slug + '.json'), 'utf8'))[i];
  const p = JSON.parse(fs.readFileSync(path.join(here, 'poses', slug + '.json'), 'utf8'))[i];
  if (p.name !== r.name) throw new Error(`${slug}:${i} poses row ${p.name} is not ${r.name}`);
  const sp = { ...r, colors: r.colors.map(c => c[0]), clothes: r.clothes === 'none' ? undefined : r.clothes, personality: traits(r.personality), gear: ownGear(r), poses: p.poses, enemyFace: true };
  return sp;
}
// An attractive or cute monster is not called fearsome (as sample.mjs); an empty personality drops its clause.
export const promptOf = sp => {
  let t = sheetPrompt(sp, { splash: false });
  if (!sp.people && ['attractive', 'cute'].includes(sp.tone)) t = t.replace(/\ba fearsome /, 'a ');
  return t.replace('; personality: ;', ';');
};
const normals = slugs => slugs.flatMap(slug => JSON.parse(fs.readFileSync(path.join(here, 'table', slug + '.json'), 'utf8')).map((r, i) => [slug, i, r]).filter(([, , r]) => r.rank === 'normal'));

const [mode, run, ...rest] = process.argv.slice(2);
if (mode === 'prompts') {
  const rows = normals(run ? [run, ...rest] : SLUGS), out = path.join(here, 'sheets', 'prompts'); fs.mkdirSync(out, { recursive: true });
  const bad = [];
  for (const [slug, i] of rows) {
    const sp = specOf(slug, i), t = promptOf(sp), id = `${slug}-${i}`;
    fs.writeFileSync(path.join(out, id + '.txt'), t);
    if (/slave/i.test(t)) bad.push(`${id}: the word slave`);
    if (/carrying (its|her|his) (?!own)/i.test(t) && /^natural/i.test(sp.item ?? '')) bad.push(`${id}: a natural weapon carried`);
    if (/personality: [^;]*\b(the|and|into|from|with)\b[^;]*;/i.test(t)) bad.push(`${id}: a habit in personality`);
    if (/undefined|null|\[object/.test(t)) bad.push(`${id}: an empty field in the prompt`);
  }
  console.log(`${rows.length} prompts in sheets/prompts; ${bad.length} problems`); for (const b of bad) console.log('  ' + b);
  process.exit(bad.length ? 1 : 0);
}
if (!['submit', 'poll'].includes(mode) || !run) { console.error('usage: node run.mjs prompts [slug ...] | submit <run> [slug ...] | poll <run>'); process.exit(1); }
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const rawDir = path.join(here, 'raw', run); fs.mkdirSync(rawDir, { recursive: true });
const stateFile = path.join(rawDir, 'state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { batches: {}, files: {} };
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
const upload = async (buf, name, type, purpose) => { const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name); return JSON.parse(await api('files', { method: 'POST', body: fd })).id; };
const template = sp => { const cm = lineCm(sp), f = path.join(E401, 'templates', `t-${cm}.png`); if (!fs.existsSync(f)) execFileSync('python3', [path.join(E93, 'make-template.py'), String(cm), f]); return f; };
const fileId = async (p, name) => { if (!state.files[p]) { state.files[p] = await upload(fs.readFileSync(p), name, 'image/png', 'vision'); save(); } return state.files[p]; };
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const costFile = path.join(here, 'cost.json');

if (mode === 'submit') {
  for (const slug of rest.length ? rest : SLUGS) {
    if (Object.values(state.batches).some(b => b.slug === slug && b.status !== 'failed')) { console.log('sent already', slug); continue; }
    try {
      const lines = [];
      for (const [, i] of normals([slug])) {
        const id = `${slug}-${i}`; if (fs.existsSync(path.join(rawDir, `${id}-sheet.png`))) continue;
        const sp = specOf(slug, i);
        const images = [{ file_id: await fileId(template(sp), `t-${lineCm(sp)}.png`) }, { file_id: await fileId(STYLE_PNG, 'style-ref.png') }];
        lines.push({ custom_id: `${id}-sheet`, method: 'POST', url: '/v1/images/edits', body: { model: MODEL, prompt: promptOf(sp), size: '1280x1024', quality: Q, background: 'transparent', output_format: 'png', images } });
      }
      if (!lines.length) continue;
      const input = await upload(Buffer.from(lines.map(l => JSON.stringify(l)).join('\n') + '\n'), `${slug}.jsonl`, 'application/jsonl', 'batch');
      const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/edits', completion_window: '24h' }) }));
      state.batches[`${slug}-${Date.now()}`] = { slug, id: b.id, n: lines.length, at: new Date().toISOString() }; save();
      console.log('submitted', slug, b.id, lines.length);
    } catch (e) { console.log('FAILED to submit', slug, String(e.message).slice(0, 300)); } // one type's error never stops the rest
  }
} else {
  let done = 0, open = 0;
  for (const [tag, rec] of Object.entries(state.batches)) {
    if (rec.saved) { done++; continue; }
    try {
      const b = JSON.parse(await api('batches/' + rec.id));
      rec.status = b.status; save();
      console.log(tag, b.status, JSON.stringify(b.request_counts));
      if (b.error_file_id && !rec.errorsShown) { console.log('  errors:', (await api(`files/${b.error_file_id}/content`)).slice(0, 800)); rec.errorsShown = true; save(); }
      if (!['completed', 'expired', 'cancelled', 'failed'].includes(b.status)) { open++; continue; }
      const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
      if (b.output_file_id) for (const line of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
        const out = JSON.parse(line), body = out.response?.body, u = body?.usage;
        if (!body?.data) { console.log('  no image', out.custom_id, JSON.stringify(body?.error ?? out.error ?? '').slice(0, 300)); continue; }
        fs.writeFileSync(path.join(rawDir, out.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
        log.push({ at: new Date().toISOString(), run, tag: out.custom_id, quality: Q, batch: rec.id, usage: u ?? null, cost: +(price(u) / 2).toFixed(5) });
      }
      fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
      rec.saved = true; save(); done++; console.log('  saved', tag);
    } catch (e) { console.log('poll error', tag, String(e.message).slice(0, 200)); open++; }
  }
  const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
  console.log(`batches saved ${done}, open ${open}; sheets ${fs.readdirSync(rawDir).filter(f => f.endsWith('-sheet.png')).length}; run ${run} $${log.filter(l => l.run === run).reduce((s, l) => s + l.cost, 0).toFixed(3)}`);
}
