// E-0388: re-download the batch outputs (free) into raw/<run>/<custom_id>.png, after the worktree holding raw/ was removed.
import fs from 'node:fs';
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const api = async p => { const r = await fetch('https://api.openai.com/v1/' + p, { headers: { Authorization: 'Bearer ' + KEY } }); if (!r.ok) throw new Error(p + ' ' + r.status); return p.endsWith('/content') ? r.text() : r.json(); };
const cost = JSON.parse(fs.readFileSync('cost.json', 'utf8'));
const batches = [...new Map(cost.filter(c => c.batch).map(c => [c.batch, c.run])).entries()];
let n = 0;
for (const [id, run] of batches) {
  const b = await api('batches/' + id);
  if (!b.output_file_id) { console.log(id, 'no output file'); continue; }
  const dir = `raw/${run}`; fs.mkdirSync(dir, { recursive: true });
  for (const line of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
    const o = JSON.parse(line), img = o.response?.body?.data?.[0]?.b64_json;
    if (img) { fs.writeFileSync(`${dir}/${o.custom_id}.png`, Buffer.from(img, 'base64')); n++; }
  }
  console.log(run, id.slice(0, 14), 'ok');
}
console.log('saved', n);
