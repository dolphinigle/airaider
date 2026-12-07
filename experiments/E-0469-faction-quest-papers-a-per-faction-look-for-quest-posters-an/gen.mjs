// E-0469: the art for the faction quest-paper mocks (the designer, 2026-12-07: "gamify the quest paper ... differ per faction ... same design
// for side quests ... use our openai api key to generate images needed, use batch"). gpt-image-2.5-sunburst at MEDIUM (D-1203).
//   Cut-outs (wax seals, crests, hanging pennants, props): 3x3 / 2x2 sheets with the API's transparent background (findings: never a key
//   colour), cut on alpha by E-0384's cut-alpha.py. Paper stocks: one opaque image each, portrait (posters) and landscape (side tickets).
//   node gen.mjs dry <job>              prints a prompt
//   node gen.mjs trial <job>[,<job>]    direct calls (the trials that settle the prompt); raw/<job>.png, cost.json
//   node gen.mjs submit <job,...|all>   one Batch API run (half price); raw/batch-<tag>.json
//   node gen.mjs poll <tag>             saves raw/<job>.png when done, logs cost.json
// The key: OPENAI_API_KEY from the environment or ~/airaider/.env; never printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw');
fs.mkdirSync(RAW, { recursive: true });
const MODEL = 'gpt-image-2.5-sunburst', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, like a polished modern fantasy mobile game. No text, letters, runes or numbers anywhere.';

// The nine factions' banners (v5/src/engine/data/factions.ts: banner colours and mark), in words for the image model.
export const FAC = { // field: the banner's ground; ink: its mark's colour
  jarldom: { field: 'cold slate blue', ink: 'white', mark: 'two thick crossed battle axes' },
  kingdom: { field: 'deep royal blue', ink: 'gold', mark: 'a rearing lion' },
  empire: { field: 'crimson', ink: 'black', mark: 'a round paper lantern' },
  isles: { field: 'saffron yellow', ink: 'teal', mark: 'a rising sun over three waves' },
  tribes: { field: 'warm ash grey', ink: 'bone cream', mark: 'one big pointed wolf fang tooth, point down' },
  bazaar: { field: 'violet', ink: 'gold', mark: 'an ornate key' },
  woods: { field: 'pearl white', ink: 'leaf green', mark: 'a single leaf' },
  throne: { field: 'black', ink: 'ember orange', mark: 'a small locked chest with an ember glowing in its keyhole' },
  horde: { field: 'dark charcoal iron', ink: 'blood red', mark: 'one big curved orc tusk, point up' },
};
const an = w => (/^[aeiou]/i.test(w) ? `an ${w}` : `a ${w}`);
for (const f of Object.values(FAC)) f.colours = `${f.field} and ${f.ink}`;
const IDS = Object.keys(FAC);

const sheet = (use, n, cells, each) => `Use: ${use}
Layout: exactly ${n * n} separate objects arranged in an even ${n}x${n} grid, each centred in its own equal cell, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every object: ${each}
${cells.map((d, i) => `Object ${i + 1}: ${d}`).join('\n')}
${STYLE}
Background: fully transparent everywhere behind and between the objects, so each one can be cut out cleanly.`;

const seal = id => `a round blob of glossy ${FAC[id].field} sealing wax with a slightly irregular melted rim, pressed with ${FAC[id].mark} in raised relief, the relief picked out in ${FAC[id].ink}.`;
const crest = id => `a heraldic shield with ${an(FAC[id].field)} field bearing ${FAC[id].mark} in ${FAC[id].ink}, large and centred, with a thin gold rim.`;
const pennant = id => `a short swallow-tailed cloth pennant hanging straight down from a small wooden rod, the cloth ${FAC[id].field} with ${an(FAC[id].ink)} edge, ${FAC[id].mark} in ${FAC[id].ink} large in its middle.`;

// The paper stocks: what each faction's request is written on (its `form` in factions.ts), plus the company's own plain notice.
const CALM = 'The whole middle of the sheet is one calm, even, LIGHT surface with only faint texture and no pattern, so small dark text printed over it stays easy to read; every decoration stays inside a narrow border band along the edges.';
export const PAPER = {
  plain: 'a plain sheet of cream parchment notice paper with slightly rough torn edges and a few faint creases; no coloured border, no ornament: an ordinary job notice',
  jarldom: 'a smooth pale birch-wood board, light and even, with a narrow border band of slate grey painted knotwork and two white iron corner brackets',
  kingdom: 'a sheet of fine ivory vellum, a royal decree, with a narrow border band of deep royal blue edged in gold filigree',
  empire: 'a sheet of pale rice paper mounted as a hanging scroll, with a narrow crimson silk border band and black lacquered wooden rods at top and bottom',
  isles: 'a sheet of sun-bleached pale sailcloth with a narrow border band of teal rope stitched around the edge and saffron yellow corner patches',
  tribes: 'a stretched piece of pale cream hide, light and even, laced into a narrow frame of wolf grey cord with small bone toggles at the corners',
  bazaar: 'a sheet of smooth pale note paper with a narrow border band of violet and gold arabesque patterns',
  woods: 'one huge pale green-white leaf, smooth and light, flattened as a sheet, with a narrow border band of fine green vines along its edge',
  throne: 'a sheet of pale ledger paper with faint ruled lines, a narrow black border band with ember orange trim and small dark iron corner caps',
  horde: 'a sheet of rough light tan paper, a little crumpled, with a narrow border band of iron grey studs and blood red painted slash marks',
};
const paper = (id, wide) => `Use: the background paper of a ${wide ? 'wide, short ticket' : 'tall quest poster'} in a fantasy colony-management game; game text is printed over it later.
View: seen flat from straight in front, filling the whole image edge to edge, no perspective, no shadow around it, nothing outside it.
The sheet: ${PAPER[id]}.
${CALM}
${STYLE}`;

export const JOBS = {
  // seals-1 was the direct trial (E-0469 README: three grey waxes too alike; jarldom bluer, tribes warmer, horde darker for seals-2)
  'seals-2': { size: '1024x1024', bg: 'transparent', prompt: sheet('nine wax seals for a fantasy colony-management game, each the seal of one kingdom or people on its letters. Shown at about 40 to 70 px on a quest paper, so each must read at a glance by its colour and its symbol.', 3, IDS.map(seal), 'one wax seal seen straight from the front, filling about 75% of its cell, round, chunky, a thick dark outline, a strong simple silhouette, no ribbon, no paper, no ground, no shadow.') },
  'crests-1': { size: '1024x1024', bg: 'transparent', prompt: sheet('nine heraldic crests for a fantasy colony-management game, each the crest of one kingdom or people. Shown at about 40 to 70 px on a quest paper, so each must read at a glance by its colours and its symbol.', 3, IDS.map(crest), 'one shield seen straight from the front, filling about 75% of its cell, a thick dark outline, bold simple shapes, no tiny details, no scroll or ribbon, no ground, no shadow.') },
  'pennants-1': { size: '1024x1024', bg: 'transparent', prompt: sheet('nine hanging cloth pennants for a fantasy colony-management game, each the banner of one kingdom or people, hung at the top of a quest paper. Shown at about 60 to 90 px tall, so each must read at a glance by its colours and its symbol.', 3, IDS.map(pennant), 'one pennant seen straight from the front, hanging straight down, filling about 80% of its cell height, a thick dark outline, bold simple shapes, no tiny details, no pole stand, no ground, no shadow.') },
  'props-1': { size: '1024x1024', bg: 'transparent', prompt: sheet('four small props for the quest papers of a fantasy colony-management game, shown small (about 24 to 48 px).', 2, [
    'a round brass thumbtack seen from the front, its head catching the light.',
    'a dark iron nail head hammered in, seen from the front, with a little rust.',
    'a plain dark brown wax seal with no symbol, round, with a melted rim.',
    'a short strip of torn beige tape with ragged ends, lying flat.'], 'one small object seen straight from the front, filling about 60% of its cell, a thick dark outline, simple chunky shapes, no ground, no shadow.') },
};
for (const id of ['plain', ...IDS]) {
  JOBS[`paper-${id}`] = { size: '1024x1536', bg: 'opaque', prompt: paper(id, false) };
  JOBS[`ticket-${id}`] = { size: '1536x1024', bg: 'opaque', prompt: paper(id, true) };
}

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
// the sync price at the published rates (text in $5, image in $8, image out $30 per 1M); a batch bills half
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const body = j => ({ model: MODEL, prompt: JOBS[j].prompt, size: JOBS[j].size, quality: QUALITY, n: 1, output_format: 'png', background: JOBS[j].bg });
const logCost = recs => {
  const f = path.join(here, 'cost.json'), log = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  log.push(...recs); fs.writeFileSync(f, JSON.stringify(log, null, 2));
};
const savePrompt = j => { fs.mkdirSync(path.join(here, 'prompts'), { recursive: true }); fs.writeFileSync(path.join(here, 'prompts', `${j}.txt`), JOBS[j].prompt); };

const [mode, arg] = process.argv.slice(2);
if (import.meta.url === `file://${process.argv[1]}`) {
  const pick = a => (a === 'all' ? Object.keys(JOBS) : (a ?? '').split(',').filter(Boolean));
  if (mode === 'dry') { for (const j of pick(arg)) console.log(`--- ${j} (${JOBS[j].size}, ${JOBS[j].bg})\n${JOBS[j].prompt}`); process.exit(0); }
  if (!KEY) { console.error('No OPENAI_API_KEY.'); process.exit(1); }
  if (mode === 'trial') {
    await Promise.all(pick(arg).map(async j => {
      savePrompt(j);
      const t0 = Date.now(); let r, out;
      try { r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body(j)) }); out = await r.json(); }
      catch (e) { out = { error: { message: e.message } }; }
      const u = out?.usage, cost = price(u);
      logCost([{ at: new Date().toISOString(), job: j, mode: 'direct', model: MODEL, size: JOBS[j].size, quality: QUALITY, bg: JOBS[j].bg, status: r?.status ?? null, usage: u ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!out?.data, ...(out?.data ? {} : { error: redact(out?.error?.message ?? '') }) }]);
      if (!out?.data) { console.log('FAIL', j, redact(out?.error?.message ?? '')); return; }
      fs.writeFileSync(path.join(RAW, `${j}.png`), Buffer.from(out.data[0].b64_json, 'base64'));
      console.log('ok', j, '$' + cost.toFixed(4));
    }));
  } else if (mode === 'submit') {
    const jobs = pick(arg), tag = `r${Date.now()}`;
    jobs.forEach(savePrompt);
    const lines = jobs.map(j => JSON.stringify({ custom_id: j, method: 'POST', url: '/v1/images/generations', body: body(j) })).join('\n') + '\n';
    const input = await upload(Buffer.from(lines), `${tag}.jsonl`, 'application/jsonl', 'batch');
    const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/generations', completion_window: '24h' }) }));
    fs.writeFileSync(path.join(RAW, `batch-${tag}.json`), JSON.stringify({ at: new Date().toISOString(), jobs, batch: b.id }, null, 1));
    console.log('submitted', tag, b.id, jobs.length, 'jobs');
  } else if (mode === 'poll') {
    const st = JSON.parse(fs.readFileSync(path.join(RAW, `batch-${arg}.json`), 'utf8'));
    const b = JSON.parse(await api('batches/' + st.batch));
    const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
    console.log(st.batch, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
    if (b.error_file_id) console.log('errors:', redact((await api(`files/${b.error_file_id}/content`)).slice(0, 600)));
    if (b.status !== 'completed' || !b.output_file_id) process.exit(b.status === 'failed' || b.status === 'expired' ? 2 : 3);
    const recs = [];
    for (const ln of (await api(`files/${b.output_file_id}/content`)).trim().split('\n')) {
      const out = JSON.parse(ln), j = out.custom_id, bd = out.response?.body, u = bd?.usage, sync = price(u);
      recs.push({ at: new Date().toISOString(), job: j, mode: 'batch', batch: st.batch, model: MODEL, size: JOBS[j]?.size, quality: QUALITY, status: out.response?.status_code ?? null, usage: u ?? null, syncPrice: +sync.toFixed(5), cost: +(sync / 2).toFixed(5), minutes: +mins.toFixed(1), ok: !!bd?.data });
      if (!bd?.data) { console.log('no image for', j, redact(JSON.stringify(out).slice(0, 300))); continue; }
      fs.writeFileSync(path.join(RAW, `${j}.png`), Buffer.from(bd.data[0].b64_json, 'base64'));
    }
    logCost(recs);
    console.log('saved', recs.filter(r => r.ok).length, 'of', recs.length, 'batch $' + recs.reduce((a, r) => a + r.cost, 0).toFixed(4));
  } else { console.error('usage: node gen.mjs <dry|trial|submit|poll> ...'); process.exit(1); }
}
