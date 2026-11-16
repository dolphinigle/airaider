// E-0358: thrall splash samples (D-0861). Each thrall is an images/edits call on the person's E-0354 merc splash (raw/full),
// with the E-0206 splash prompt (splashFacesPrompt) filled from thrall-specs.json over the merc spec, plus two lines in front:
// REF (redraw this person as a thrall, the merc outfit and gear dropped) and THRALL (what the restraints are).
//   node thrall.mjs render [id ...]   -> prompts/<file>.txt, no API call
//   node thrall.mjs direct <run> [id ...]   -> direct images/edits (trials go direct, D-0587); raw/<run>/<file>-thrall.png, costs in cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { splashFacesPrompt, spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const E354 = path.join(here, '../E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row');
const MODEL = 'gpt-image-2.5-sunburst', Q = process.env.QUALITY || 'medium';
const THRALLS = JSON.parse(fs.readFileSync(path.join(here, 'thrall-specs.json'), 'utf8'));
const mercSpec = id => { const [t, k] = id.split('/'); return JSON.parse(fs.readFileSync(path.join(E354, 'specs', t + '.json'), 'utf8'))[k]; };
const file = id => id.replace('/', '__').replace('#', '-');

const REF = 'The reference image is this person\'s earlier art: the large panel and the four face portraits on the right. Draw exactly this person again, with the same face, hair, skin, body and build, now as a captive thrall. Leave the reference\'s outfit, armour, weapons and gear out, apart from the one small keepsake the Subject names: dress and equip them only as the Subject below says. Make a new image with the same layout as the reference.';
// THRALL follows the spec: restraints only where it has them, the collar line only with a collar (E-0358 cold read t2).
const THRALL = sp => {
  const none = /no restraints/.test(sp.clothes), collar = /collar|round (?:his|her) neck/.test(sp.clothes);
  return 'They are a captive worker in a fantasy RPG, held as a thrall: the rags are dull, faded, worn cloth' +
    (none ? '; they wear no restraints of any kind, only their clothes' : '; each restraint is plain working gear made only of the material the Subject names' + (/\biron\b/.test(sp.clothes.split('restraints:')[1] ?? '') ? ', the iron dull, worn and matte' : '') + ', drawn simply and practically') +
    (collar ? '; the collar hangs loose and low on the collarbones, with clear space at the throat' + (/ring at its front/.test(sp.clothes) ? '' : ', its front smooth and plain all the way round') : '') + '; it is an ordinary working day.';
};

export const thrallSpec = id => {
  const t = THRALLS[id];
  if (t.new) { const { splash, sheet, temperament, weight, new: _, ...rest } = t; return { ...rest, poses: { splash, ...(sheet ?? {}) } }; } // D-0862: a new character, its own full spec
  const m = mercSpec(id.split('#')[0]);
  const { splash, temperament, weight, ...over } = t;
  const sp = { ...m, ...over, poses: { ...m.poses, splash } };
  delete sp.posture; if (t.posture) sp.posture = t.posture;
  return sp;
};
export const thrallPrompt = id => [...(THRALLS[id].new ? [] : [REF]), splashFacesPrompt(thrallSpec(id)), THRALL(thrallSpec(id))].join('\n');


// Sheets (E-0354 run.mjs, the same call): images/edits with the stand-in height template and the thrall splash, spritePrompt with template + standin.
const E213 = path.join(here, '../E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass');
const template = cm => {
  const f = path.join(E213, 'templates', `t-${cm}.png`);
  if (!fs.existsSync(f)) execFileSync('python3', [path.join(E213, 'make-template.py'), String(cm), f]);
  return f;
};
// E-0358 cold read of the sheets: a thrall's own walk (chained wrists, fettered ankles, what they carry) replaces the template walk,
// and a barefoot woman's hurt line names no boots or outer layer.
export const sheetPrompt = id => {
  const sp = thrallSpec(id), sh = THRALLS[id].sheet ?? {};
  let s = spritePrompt(sp, { template: true, standin: true });
  if (sh.walkA) s = s.replace(/11 walk A, the weapon carried as in idle, step: [^;]*;/, `11 walk A, ${sh.walkA};`);
  if (sh.walkB) s = s.replace(/12 walk B, the weapon carried the same way, passing: [^;]*;/, `12 walk B, ${sh.walkB};`);
  if (sp.gender === 'woman' && /bare feet|barefoot/.test(sp.clothes)) s = s.replace('a few rips on the sleeves, the outer layer (coat, cloak, cape, sash) and the hem below mid-thigh, scuffs on the boots', 'a few rips on the sleeves and the hem below mid-thigh, scuffs on the bare feet');
  return s;
};
const findSplash = id => { for (const r of fs.readdirSync(path.join(here, 'raw'))) { const f = path.join(here, 'raw', r, file(id) + '-thrall.png'); if (fs.existsSync(f)) return f; } return null; };
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const [mode, ...rest] = process.argv.slice(2);
if (mode === 'render') {
  const ids = rest.length ? rest : Object.keys(THRALLS).filter(k => !k.startsWith('_'));
  fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  for (const id of ids) fs.writeFileSync(path.join(here, 'prompts', file(id) + '.txt'), thrallPrompt(id) + '\n');
  console.log('rendered', ids.length);
} else if (mode === 'direct') {
  const [run, ...ids0] = rest;
  const ids = ids0.length ? ids0 : Object.keys(THRALLS).filter(k => !k.startsWith('_'));
  const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
  const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
  const dir = path.join(here, 'raw', run); fs.mkdirSync(dir, { recursive: true });
  const costFile = path.join(here, 'cost.json');
  await Promise.all(ids.map(async id => {
    const out = path.join(dir, file(id) + '-thrall.png');
    if (fs.existsSync(out)) return;
    const isNew = !!THRALLS[id].new;
    const src = path.join(E354, 'raw', 'full', file(id.split('#')[0]) + '-splash.png');
    let body, endpoint, headers = { Authorization: 'Bearer ' + KEY };
    if (isNew) { endpoint = 'images/generations'; headers['Content-Type'] = 'application/json'; body = JSON.stringify({ model: MODEL, prompt: thrallPrompt(id), size: '1024x1024', quality: Q, n: 1 }); }
    else {
      endpoint = 'images/edits'; body = new FormData();
      body.append('model', MODEL); body.append('prompt', thrallPrompt(id)); body.append('size', '1024x1024'); body.append('quality', Q);
      body.append('image[]', new Blob([fs.readFileSync(src)], { type: 'image/png' }), 'reference.png');
    }
    let r;
    for (let tries = 0; ; tries++) {
      r = await fetch('https://api.openai.com/v1/' + endpoint, { method: 'POST', headers, body });
      if (r.ok || tries >= 3 || !(r.status === 429 || r.status >= 500)) break;
      await new Promise(res => setTimeout(res, 5000 * (tries + 1)));
    }
    const txt = await r.text();
    if (!r.ok) { console.error(id, r.status, txt.slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); return; }
    const j = JSON.parse(txt);
    fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
    if (!isNew) fs.copyFileSync(src, path.join(dir, file(id) + '-merc.png'));
    const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
    log.push({ at: new Date().toISOString(), run, tag: 'thrall-' + id, quality: Q, direct: true, usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) });
    fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
    console.log('thrall', id, '$' + price(j.usage).toFixed(4));
  }));
} else if (mode === 'sheet-render') {
  fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  for (const id of rest) fs.writeFileSync(path.join(here, 'prompts', file(id) + '-sheet.txt'), sheetPrompt(id) + '\n');
  console.log('rendered', rest.length);
} else if (mode === 'sheet') {
  const [run, ...ids] = rest;
  const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
  const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
  const dir = path.join(here, 'raw', run); fs.mkdirSync(dir, { recursive: true });
  const costFile = path.join(here, 'cost.json');
  await Promise.all(ids.map(async id => {
    try {
      const out = path.join(dir, file(id) + '-sheet.png'); if (fs.existsSync(out)) return;
      const sp = thrallSpec(id), sPng = findSplash(id); if (!sPng) { console.error('no splash', id); return; }
      const fd = new FormData();
      fd.append('model', MODEL); fd.append('prompt', sheetPrompt(id)); fd.append('size', '1280x1024'); fd.append('quality', Q);
      fd.append('image[]', new Blob([fs.readFileSync(template(sp.height_cm))], { type: 'image/png' }), 'template.png');
      fd.append('image[]', new Blob([fs.readFileSync(sPng)], { type: 'image/png' }), 'splash.png');
      let r;
      for (let tries = 0; ; tries++) {
        r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
        if (r.ok || tries >= 3 || !(r.status === 429 || r.status >= 500)) break;
        await new Promise(res => setTimeout(res, 5000 * (tries + 1)));
      }
      const txt = await r.text();
      if (!r.ok) { console.error(id, r.status, txt.slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); return; }
      const j = JSON.parse(txt);
      const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
      log.push({ at: new Date().toISOString(), run, tag: 'sheet-' + id, quality: Q, direct: true, usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) });
      fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
      fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
      console.log('sheet', id, '$' + price(j.usage).toFixed(4));
    } catch (err) { console.error(id, String(err).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); }
  }));
} else { console.error('usage: node thrall.mjs render [id ...] | direct <run> [id ...]'); process.exit(1); }
