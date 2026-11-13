// E-0211: the 21 skill icons, E-0205's keyed icon recipe (pure magenta ground, 3x3 sheet, cut to 256 px transparent PNGs by cut.py),
// on gpt-image-2.5-sunburst at low (D-0570), through the OpenAI Batch API (D-0581; batch-test.mjs of E-0206 is the pattern).
// Designer, 2026-11-13: "also use gpt 2.5 to generate good looking icons for the skills".
//   node gen-icons.mjs submit [sheet,...]   one batch, one request per sheet; writes raw/batch-<tag>.json
//   node gen-icons.mjs poll <tag>           prints status; when done saves raw/<sheet>.png, logs cost.json, cuts raw/icons/<name>.png
// The key: OPENAI_API_KEY from the environment or the main checkout's .env (absolute path); never printed.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw'), OUT = path.join(RAW, 'icons');
fs.mkdirSync(OUT, { recursive: true });
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';

// sheet -> nine [file name, what to draw]; sheet c's last six are second takes (a different picture) of the harder ones
export const SHEETS = {
  a: [
    ['melee', 'a steel longsword with a gold hilt and a red leather grip, blade pointing up'],
    ['ranged', 'a curved wooden bow with a nocked arrow with white fletching, drawn and ready'],
    ['magic', 'a wizard staff of twisted dark wood topped with a glowing violet crystal, with small crackles of fire, frost and lightning around the crystal'],
    ['spirit', 'a white dove with spread wings and a glowing golden halo ring above it'],
    ['nature', 'a green seedling with two round leaves sprouting from a small mound of brown soil'],
    ['athletics', 'a brown leather running sandal with small white wings at the heel and speed lines'],
    ['mining', 'an iron pickaxe with a wooden handle resting on a grey rock with a shiny blue ore vein'],
    ['cooking', 'a black iron cooking pot with steam rising and a wooden ladle sticking out'],
    ['crafting', 'a carpenter hand saw cutting into a light wooden plank, with a few wood shavings'],
  ],
  b: [
    ['tailoring', 'a spool of red thread with a silver sewing needle threaded through it'],
    ['survival', 'a small green canvas tent with a crackling campfire in front of it'],
    ['artistry', 'a wooden painter palette with bright blobs of red, blue and yellow paint and a paintbrush'],
    ['negotiation', 'two hands in a firm handshake, one in a brown sleeve and one in a blue sleeve'],
    ['leadership', 'a red war banner waving on a wooden pole with a gold star emblem on the cloth'],
    ['intimidation', 'a horned dark iron war helmet with glowing red eyes in its visor slit'],
    ['lore', 'a wise brown owl perched on top of a closed old leather tome'],
    ['smithing', 'a blacksmith hammer striking a black iron anvil with bright orange sparks'],
    ['roguery', 'a purple drawstring coin pouch with an old iron skeleton key hanging beside it'],
  ],
  c: [
    ['animal-handling', 'a friendly brown horse head with a leather bridle'],
    ['doctor', 'a brown leather physician bag with a white cross in a red circle on its side'],
    ['alchemy', 'a round glass flask of bubbling bright green liquid on a small brass stand with a blue flame under it'],
    ['magic-2', 'a glowing blue arcane orb floating above an open hand-sized spellbook, with little stars around it'],
    ['spirit-2', 'a soft glowing white-gold spirit wisp flame with a small heart shape in its core and tiny sparkles'],
    ['negotiation-2', 'a golden balance scale with a gold coin on one pan and a small rolled contract on the other'],
    ['lore-2', 'an ancient grey stone tablet carved with glowing blue runes'],
    ['intimidation-2', 'a snarling horned skull with glowing red eyes'],
    ['roguery-2', 'a black hooded thief mask over a pair of crossed lockpicks'],
  ],
};

export const promptFor = icons => `Use: nine separate game icons for a fantasy colony-management game: the skills a mercenary can have. They are shown small (about 20 to 40 px) beside numbers, so each must read at a glance.
Layout: exactly nine separate icons arranged in an even 3x3 grid, each centred in its own equal third of the image, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every icon: one flat solid pure magenta (#FF00FF) background, the same everywhere, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its third, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${icons.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

const envFile = '/home/irvan/airaider/.env';
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
const api = async (p, init = {}) => {
  const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(redact(`${p} ${r.status} ${t.slice(0, 400)}`));
  return t;
};
const upload = async (buf, name, type, purpose) => {
  const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name);
  return JSON.parse(await api('files', { method: 'POST', body: fd })).id;
};
// The sync price at the published rates (text in $5, image in $8, image out $30 per 1M); the batch bill is half of it.
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };

const [mode, arg] = process.argv.slice(2);
if (import.meta.url === `file://${process.argv[1]}`) {
  if (!KEY) { console.error('No OPENAI_API_KEY.'); process.exit(1); }
  if (mode === 'submit') {
    const sheets = (arg ?? 'a,b,c').split(',');
    const tag = `r${Date.now()}`;
    const lines = sheets.map(sh => {
      const prompt = promptFor(SHEETS[sh]);
      fs.writeFileSync(path.join(RAW, `prompt-${sh}.txt`), prompt);
      return JSON.stringify({ custom_id: `sheet-${sh}`, method: 'POST', url: '/v1/images/generations', body: { model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png' } });
    }).join('\n') + '\n';
    const input = await upload(Buffer.from(lines), `${tag}.jsonl`, 'application/jsonl', 'batch');
    const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/generations', completion_window: '24h' }) }));
    fs.writeFileSync(path.join(RAW, `batch-${tag}.json`), JSON.stringify({ at: new Date().toISOString(), sheets, batch: b.id }, null, 1));
    console.log('submitted', tag, b.id);
  } else if (mode === 'poll') {
    const st = JSON.parse(fs.readFileSync(path.join(RAW, `batch-${arg}.json`), 'utf8'));
    const b = JSON.parse(await api('batches/' + st.batch));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(st.batch, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
    if (b.error_file_id) console.log('errors:', redact((await api(`files/${b.error_file_id}/content`)).slice(0, 600)));
    if (b.status !== 'completed' || !b.output_file_id) process.exit(b.status === 'failed' || b.status === 'expired' ? 2 : 3);
    const costFile = path.join(here, 'cost.json');
    const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
    for (const ln of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
      const out = JSON.parse(ln), sh = out.custom_id.replace('sheet-', ''), body = out.response?.body, u = body?.usage;
      if (log.some(r => r.batch === st.batch && r.sheet === sh)) continue;
      const sync = price(u);
      log.push({ at: new Date().toISOString(), sheet: sh, model: MODEL, size: SIZE, quality: QUALITY, batch: st.batch, status: out.response?.status_code ?? null, usage: u ?? null, syncPrice: +sync.toFixed(5), cost: +(sync / 2).toFixed(5), minutes: +mins.toFixed(1), ok: !!body?.data });
      if (!body?.data) { console.log('no image for', sh, redact(JSON.stringify(out).slice(0, 400))); continue; }
      const png = path.join(RAW, `sheet-${sh}.png`);
      fs.writeFileSync(png, Buffer.from(body.data[0].b64_json, 'base64'));
      const f = spawnSync('python3', [path.join(here, 'cut.py'), png, OUT, SHEETS[sh].map(([n]) => n).join(',')]);
      console.log('saved', sh, 'out', u?.output_tokens, 'batch $' + (sync / 2).toFixed(5), f.status === 0 ? 'cut ok' : 'cut FAIL ' + String(f.stderr).slice(0, 300));
    }
    fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  } else { console.error('usage: node gen-icons.mjs <submit [a,b,c] | poll <tag>>'); process.exit(1); }
}
