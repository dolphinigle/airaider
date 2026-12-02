// E-0433: the 13 new enemy types' 208 normal sheets on Batch (docs/design/enemy-art.md; D-1218, D-1222; D-1103 points 170, 884, 885).
// The prompt is E-0431 sheet.mjs's ROUND=3 prompt (v76c template, no painted effects, the curled cadaver), built row by row from E-0432's
// tables. sheet.mjs runs its CLI on import, so its prompt code is copied here word for word (E-0403 specOf/promptOf, the V76 lines with the
// round-2 changes, the round-2/3 swaps, prompt-fixes.json all and all2). The demo rows' own fixes (rows2, rows3) apply only to the E-0432 row
// with the demo row's name; round 1's rows are not E-0432 rows and their fixes are not used. This run's audit fixes: fixes.json
// {"all": [[from, to]], "rows": {"<slug>-<i>": [[from, to]]}}, each checked to apply.
// gpt-image-2.5-sunburst, images/edits, 1280x1008, medium, transparent, PNG; the v76c template (half size) and E-0393's style strip; no re-rolls.
//   node run.mjs prompts [slug ...]      prompts/<slug>-<i>.txt and the asserts (no API)
//   node run.mjs submit [slug ...]       one batch a type, the types not yet sent
//   node run.mjs poll                    raw/<slug>-<i>-sheet.png, cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const E431 = dir('E-0431'), E432 = dir('E-0432');
const { sheetPrompt } = await import(path.join(dir('E-0401'), 'prompt.mjs'));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium';
const STYLE_PNG = path.join(dir('E-0393'), 'style-ref.png'), TEMPLATE_PNG = path.join(E431, 'templates', 't-foe-v76c.png');
const SLUGS = fs.readdirSync(path.join(E432, 'table')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
const table = slug => JSON.parse(fs.readFileSync(path.join(E432, 'table', slug + '.json'), 'utf8'));
const posesOf = slug => JSON.parse(fs.readFileSync(path.join(E432, 'poses', slug + '.json'), 'utf8'));
const demoName = slug => { const f = path.join(E431, 'table', slug + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))[0].name : null; };

// E-0403 run.mjs / E-0431 sheet.mjs, word for word.
const traits = p => { const out = []; for (const x of (p ?? '').split(';')[0].split(',')) { const w = x.trim(); if (!w || w.split(/\s+/).length > 2) break; out.push(w); } return out.length >= 2 ? out.join(', ') : ''; };
const ownGear = r => (/^natural/i.test(r.item ?? '') && /^(its|her|his) (?!own\b)/i.test(r.gear) ? r.gear.replace(/^(its|her|his) /i, '$1 own ') : r.gear);
function specOf(slug, i) {
  const r = table(slug)[i], p = posesOf(slug)[i];
  if (p.name !== r.name) throw new Error(`${slug}:${i} poses row ${p.name} is not ${r.name}`);
  p.poses.corpse = p.poses.corpse.replace(/^(crumpled|sprawled|slumped|fallen|collapsed|lying|curled) dead (on (his|her|its) (back|side|front)|face-down|to (his|her|its) knees and folded forward|on (his|her|its) knees( and folded forward)?)( in a (narrow |heavy |small )?heap)?( with legs [a-z ]+?(?=,)| with knees bent| with legs to one side)?/, (m, v, o, x, y, z, w, pr) => `curled dead on ${pr || x || w || 'its'} side`);
  // E-0433: the corpse lines round 3's regex missed (23 of 208: toppled, sprawled, flat on its back, face-down, a mound where it stood): the
  // leading posture up to the first comma becomes the curl; coils, a ring-body and other limbless shapes keep theirs (no knees to draw up).
  const pr = { man: 'his', woman: 'her' }[r.gender] ?? 'its';
  if (!/^curled dead on (his|her|its) side/.test(p.poses.corpse) && /^(toppled|sprawled|fallen|lying|collapsed|slumped|curled|flat)\b[^,]*/.test(p.poses.corpse) && !/coils|legs limp in the air/.test(p.poses.corpse))
    p.poses.corpse = p.poses.corpse.replace(/^[^,]*/, `curled dead on ${pr} side`);
  return { ...r, colors: r.colors.map(c => c[0]), clothes: r.clothes === 'none' ? undefined : r.clothes, personality: traits(r.personality), gear: ownGear(r), poses: p.poses, enemyFace: true };
}
const promptOf = sp => {
  let t = sheetPrompt(sp, { splash: false });
  if (!sp.people && ['attractive', 'cute'].includes(sp.tone)) t = t.replace(/\ba fearsome /, 'a ');
  return t.replace('; personality: ;', ';');
};
const V76 = {
  'The first input image is the empty sprite sheet': "The first input image is the sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and the cells' backgrounds transparent. Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cells, how far the reach goes: replace it with this enemy in that cell's pose, and leave no stand-in.",
  'Layout: the image (1280 by 1024 pixels)': 'Layout: the image (1280 by 1008 pixels) is divided into cells by thin cyan (#00FFFF) separator lines between neighbouring cells, each running from edge to edge or to the line it meets; no outline around the image or any cell. Three rows of equal height. Top row: four narrow cells. Middle row and bottom row: two narrow cells, then one wide cell as wide as two narrow ones.',
  'Idle A and B, idle A and the injured stance': 'Idle A and B, idle A and the injured stance, the wind-up with the attack, and the cast wind-up with the cast are animation frames: the same figure at the same size, the body in the same spot inside its cell (in a wide cell, at its left), only the pose changing. In the attack and cast cells the figure stands in the left half and strikes to the right.',
  'All sprites face right': "Size: in every cell draw the figure at the stand-in's scale, one consistent size throughout (a kneeling or fallen pose keeps that scale and is lower). All figures face right, toward the enemy side. The feet, and anything set on the ground or lying on it, rest on the cell's bottom edge; everything else stays inside its cell, clear of every line and every image edge. In the bottom row the cell's bottom edge is the image's bottom edge: the feet stand on it and no line is drawn there. In the narrow cells a long weapon stands upright close to the body, its top well below the top of the cell.",
  'Background: transparent inside every box': 'Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their gear and small effects.',
};
const FIXES = JSON.parse(fs.readFileSync(path.join(E431, 'prompt-fixes.json'), 'utf8'));
const OWN = fs.existsSync(path.join(here, 'fixes.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'fixes.json'), 'utf8')) : { all: [], rows: {} };
const swap = (p, a, b, what) => { if (!p.includes(a)) throw new Error(`${what} does not apply: ${a.slice(0, 70)}`); return p.split(a).join(b); };
export function prompt(slug, i) {
  const id = `${slug}-${i}`, sp = specOf(slug, i);
  const lines = promptOf(sp).split('\n');
  for (const [start, line] of Object.entries(V76)) { const k = lines.findIndex(l => l.startsWith(start)); if (k < 0) throw new Error(`${id}: no line starting "${start}"`); lines[k] = line; }
  let p = lines.join('\n').replace(/\bboxes\b/g, 'cells').replace(/\bbox\b/g, 'cell').replace(/,?\s*\d{3}\s*cm( tall)?/g, '');
  const he = { man: ['He', 'his'], woman: ['She', 'her'] }[sp.gender];
  if (he) p = p.split('They are a grown adult in their mid-twenties or older').join(`${he[0]} is a grown adult in ${he[1]} mid-twenties or older`);
  p = p.split('a big head about a quarter of the standing height, broad body').join('big head, broad body');
  p = swap(p, 'the figures, their gear and small effects.', 'the figures and their gear.', `${id}: round-2 swap`);
  p = swap(p, 'a limp heap where the figure stood, no wider than the figure standing, the limbs slack, the eyes blank, the whole body inside its narrow cell',
    "a lifeless cadaver, knees drawn up into the stand-in's curled shape, the eyes neither closed nor looking, the whole body and everything lying with it inside its narrow cell", `${id}: round-3 swap`);
  for (const [a, b] of FIXES.all.filter(([a]) => !(/thrown weapon or rock|figure's own eyes|Every cell wears the same outfit|outside the damaged and defeated cells/.test(a) && !p.includes(a)))) p = swap(p, a, b, `${id}: E-0431 fix`);   // the outfit lines are absent on unclothed rows
  for (const [a, b] of FIXES.all2 ?? []) p = p.split(a).join(b);
  if (demoName(slug) === sp.name) for (const [a, b] of [...(FIXES.rows2?.[slug] ?? []), ...(FIXES.rows3?.[slug] ?? [])]) p = swap(p, a, b, `${id}: demo-row fix`);
  // E-0433 audit (audit-1.json), the shared lines, fixed for every row by cutting or moving words:
  p = p.split('no fire, glows, rings, waves, bursts').join('no fire, glows, waves, bursts');   // "rings" read as worn rings (3 of 13 readers)
  p = p.replace(/Every layer the outfit names is drawn in full and opaque, torn only in the damaged cell, ((?:the|his|her|its) [^.]*? included)/, 'Every layer the outfit names, $1, is drawn in full and opaque, torn only in the damaged cell');   // "X included" read as torn (3)
  p = p.split('turned on the heroes to the right;').join('turned on the heroes to the right (a head bowed or thrown back still faces right);');   // cells with a bowed or raised head (4)
  p = p.split('where a cell names no expression: a hard glare in the idle and wind-up cells').join("where a cell names no expression: idle B keeps idle A's, a hard glare in idle A and the wind-up cells");   // idle B's face flickered (1)
  p = p.split(' (a crack, a dent, a scuff in its own skin, shell, bark or scales)').join('');   // the monster hurt list pulled the wrong surface (2)
  if (!sp.people) p = p.split('the same person as every other cell').join('the same creature as every other cell');   // a person's face on a beast (1)
  p = p.split('In the wide cells the figure is in the left half and strikes to the right.').join('In the wide cells the body is in the left half and the reach runs into the right half.');   // the reach read as kept in the left half (2)
  for (const [a, b] of OWN.all ?? []) if (!a.startsWith('?')) p = swap(p, a, b, `${id}: E-0433 fix`); else p = p.split(a.slice(1)).join(b);   // "?..." applies where present
  for (const [a, b] of OWN.rows?.[id] ?? []) p = swap(p, a, b, `${id}: E-0433 row fix`);
  if (/slave/i.test(p) || /undefined|null|\[object/.test(p)) throw new Error(`${id}: a banned word or empty field`);
  if (/\b(dogs?|hounds?|wolves)\b|\bwolf\b(?!\s*(head|ears?|tail|grey|gray|fur|pelt|skull|-eared))/i.test(p)) throw new Error(`${id}: a dog, hound or wolf outside the Beasts type (point 288)`);
  if (!p.trimEnd().split('\n').pop().startsWith('Background:')) throw new Error(`${id}: the Background line is not last`);
  return p;
}
export const normals = slugs => slugs.flatMap(slug => table(slug).map((r, i) => [slug, i, r]).filter(([, , r]) => r.rank === 'normal'));

const [mode, ...rest] = process.argv.slice(2);
if (import.meta.url !== `file://${process.argv[1]}`) { /* imported */ }
else if (mode === 'prompts') {
  const out = path.join(here, 'prompts'); fs.mkdirSync(out, { recursive: true }); const bad = [], words = [];
  for (const [slug, i] of normals(rest.length ? rest : SLUGS)) {
    try { const t = prompt(slug, i); fs.writeFileSync(path.join(out, `${slug}-${i}.txt`), t); words.push(t.split(/\s+/).length); } catch (e) { bad.push(e.message); }
  }
  console.log(`${words.length} prompts, ${Math.min(...words)}-${Math.max(...words)} words; ${bad.length} problems`); for (const b of bad) console.log('  ' + b);
  process.exit(bad.length ? 1 : 0);
} else if (mode === 'submit' || mode === 'poll') {
  const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  const rawDir = path.join(here, 'raw'); fs.mkdirSync(rawDir, { recursive: true });
  const stateFile = path.join(rawDir, 'state.json');
  const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { batches: {}, files: {} };
  const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 1));
  const api = async (p, init = {}, raw = false) => {
    for (let tries = 0; ; tries++) {
      const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
      if (r.ok) return raw ? Buffer.from(await r.arrayBuffer()) : r.text();
      const t = await r.text();
      if ((r.status === 429 || r.status >= 500) && tries < 4) { await new Promise(res => setTimeout(res, 5000 * (tries + 1))); continue; }
      throw new Error(`${p} ${r.status} ${t.slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')}`);
    }
  };
  const upload = async (buf, name, type, purpose) => { const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name); return JSON.parse(await api('files', { method: 'POST', body: fd })).id; };
  const fileId = async (p, name) => { if (!state.files[p]) { state.files[p] = await upload(fs.readFileSync(p), name, 'image/png', 'vision'); save(); } return state.files[p]; };
  const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
  const costFile = path.join(here, 'cost.json');
  if (mode === 'submit') {
    for (const slug of rest.length ? rest : SLUGS) {
      if (Object.values(state.batches).some(b => b.slug === slug && b.status !== 'failed')) { console.log('sent already', slug); continue; }
      try {
        const images = [{ file_id: await fileId(TEMPLATE_PNG, 't-foe-v76c.png') }, { file_id: await fileId(STYLE_PNG, 'style-ref.png') }], lines = [];
        for (const [, i] of normals([slug])) {
          const id = `${slug}-${i}`; if (fs.existsSync(path.join(rawDir, `${id}-sheet.png`))) continue;
          lines.push({ custom_id: `${id}-sheet`, method: 'POST', url: '/v1/images/edits', body: { model: MODEL, prompt: prompt(slug, i), size: '1280x1008', quality: Q, background: 'transparent', output_format: 'png', images } });
        }
        if (!lines.length) continue;
        const input = await upload(Buffer.from(lines.map(l => JSON.stringify(l)).join('\n') + '\n'), `${slug}.jsonl`, 'application/jsonl', 'batch');
        const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/edits', completion_window: '24h' }) }));
        state.batches[`${slug}-${Date.now()}`] = { slug, id: b.id, n: lines.length, at: new Date().toISOString() }; save();
        console.log('submitted', slug, b.id, lines.length);
      } catch (e) { console.log('FAILED to submit', slug, String(e.message).slice(0, 300)); }
    }
  } else {
    let done = 0, open = 0;
    for (const [tag, rec] of Object.entries(state.batches)) {
      if (rec.saved) { done++; continue; }
      try {
        const b = JSON.parse(await api('batches/' + rec.id)); rec.status = b.status; save();
        console.log(tag, b.status, JSON.stringify(b.request_counts));
        if (b.error_file_id && !rec.errorsShown) { console.log('  errors:', (await api(`files/${b.error_file_id}/content`)).slice(0, 800)); rec.errorsShown = true; save(); }
        if (!['completed', 'expired', 'cancelled', 'failed'].includes(b.status)) { open++; continue; }
        const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
        if (b.output_file_id) {
          const buf = await api(`files/${b.output_file_id}/content`, {}, true); let s = 0;
          while (s < buf.length) {   // line by line: the whole file is too long for one string (E-0430)
            let e = buf.indexOf(10, s); if (e < 0) e = buf.length; const line = buf.subarray(s, e).toString('utf8'); s = e + 1; if (!line.trim()) continue;
            const out = JSON.parse(line), body = out.response?.body, u = body?.usage;
            if (!body?.data) { console.log('  no image', out.custom_id, JSON.stringify(body?.error ?? out.error ?? '').slice(0, 300)); continue; }
            fs.writeFileSync(path.join(rawDir, out.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
            log.push({ at: new Date().toISOString(), tag: out.custom_id, quality: Q, batch: rec.id, usage: u ?? null, cost: +(price(u) / 2).toFixed(5) });
          }
        }
        fs.writeFileSync(costFile, JSON.stringify(log, null, 1)); rec.saved = true; save(); done++; console.log('  saved', tag);
      } catch (e) { console.log('poll error', tag, String(e.message).slice(0, 200)); open++; }
    }
    const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
    console.log(`batches saved ${done}, open ${open}; sheets ${fs.readdirSync(rawDir).filter(f => f.endsWith('-sheet.png')).length}; spent $${log.reduce((s, l) => s + l.cost, 0).toFixed(3)}`);
  }
} else { console.error('usage: node run.mjs prompts [slug ...] | submit [slug ...] | poll'); process.exit(1); }
