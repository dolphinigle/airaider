// E-0398 v34 (D-1103 point 243): a direct trial of curio sheets drawn from text alone (no style image), beside the same sheets drawn
// with the style strip in the bulk run. Logs cost.json.   node bulk-trial.mjs <type>/<enemy>/<sheet-id> ...
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { curioSheetPrompt } from './prompts3.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const price = (u) => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
await Promise.all(process.argv.slice(2).map(async (k) => {
  const [t, e, id] = k.split('/');
  const loc = JSON.parse(fs.readFileSync(path.join(here, 'curios/out', t, e + '.json'), 'utf8'));
  const sh = JSON.parse(fs.readFileSync(path.join(here, 'bulk', t, e, 'raw', 'sheets.json'), 'utf8')).find((s) => s.id === id);
  const by = (n) => loc.curios.find((c) => c.name === n) || null;
  const prompt = curioSheetPrompt(by(sh.top), sh.bottom ? by(sh.bottom) : null, loc.locationType);
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt, size: '1536x1536', quality: 'medium', n: 1, background: 'transparent', output_format: 'png' }) });
  const j = await r.json();
  if (!r.ok) { console.log('fail', k, JSON.stringify(j).slice(0, 200)); return; }
  const out = path.join(here, 'bulk/trial', `${t}--${e}--${id}`);
  fs.writeFileSync(out + '.png', Buffer.from(j.data[0].b64_json, 'base64')); fs.writeFileSync(out + '-prompt.txt', prompt);
  const c = +price(j.usage).toFixed(5), log = JSON.parse(fs.readFileSync(path.join(here, 'cost.json'), 'utf8'));
  log.push({ at: new Date().toISOString(), round: 'trial-textstyle', tag: k, direct: true, usage: j.usage, cost: c }); fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(log, null, 1));
  console.log('ok', k, '$' + c, 'out tokens', j.usage.output_tokens);
}));
