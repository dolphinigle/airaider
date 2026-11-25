// E-0403 (D-1103 point 314: "no rerolls but for refused do fix them"): a refused sheet, its row reworded, drawn again direct (synchronous),
// from its prompt in sheets/prompts/ (node run.mjs prompts <slug> renders it).   node fix-refused.mjs <slug>-<index> ...
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const E401 = dir('E-0401'), E93 = dir('E-0393');
const { lineCm } = await import(path.join(E401, 'prompt.mjs'));
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
for (const id of process.argv.slice(2)) {
  const [, slug, i] = id.match(/^(.*)-(\d+)$/), r = JSON.parse(fs.readFileSync(path.join(here, 'table', slug + '.json'), 'utf8'))[+i];
  const cm = lineCm(r), t = path.join(E401, 'templates', `t-${cm}.png`);
  if (!fs.existsSync(t)) execFileSync('python3', [path.join(E93, 'make-template.py'), String(cm), t]);
  const fd = new FormData();
  fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', fs.readFileSync(path.join(here, 'sheets', 'prompts', id + '.txt'), 'utf8'));
  fd.append('size', '1280x1024'); fd.append('quality', 'medium'); fd.append('n', '1'); fd.append('background', 'transparent'); fd.append('output_format', 'png');
  for (const f of [t, path.join(E93, 'style-ref.png')]) fd.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), path.basename(f));
  const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
  if (!j.data) { console.log('refused again', id, JSON.stringify(j.error ?? j).slice(0, 300)); continue; }
  fs.writeFileSync(path.join(here, 'raw', 'n1', `${id}-sheet.png`), Buffer.from(j.data[0].b64_json, 'base64'));
  const log = JSON.parse(fs.readFileSync(path.join(here, 'cost.json'), 'utf8')); log.push({ at: new Date().toISOString(), run: 'n1-fix', tag: id, quality: 'medium', usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) });
  fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(log, null, 1));
  console.log('saved', id, '$' + price(j.usage).toFixed(4));
}
