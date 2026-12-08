// E-0476 (D-1103 point 1268): the Port's art (copied from E-0471's runner), one of each Armory file, on the OpenAI Batch API (half price),
// gpt-image-2.5-sunburst at medium only. Templates are reused, not copied:
//   building sheet: v5/scripts/gen-building-sheets.mjs promptOf (E-0379/E-0415), 1024x1024, a 2x2 top-view sheet -> img/buildings
//   room sheets:    E-0428 art.mjs T.room with MERC, 3072x2592, above and below (E-0430 full.mjs's call)          -> img/hold/rooms
//   chibi sheet:    E-0428 art.mjs T.chibi, 1536x1024, the above-ground room sheet attached at 1536 wide (stage 2)  -> img/hold/chibi
//   node gen.mjs dry [id]      list requests (or print one prompt); writes prompts/<id>.txt (an edited prompt file wins)
//   node gen.mjs submit 1|2    submit a stage (skips what has an image or is pending)
//   node gen.mjs poll          save finished batches' images to raw/, log cost
//   node gen.mjs cost
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { T, MERC, MODEL, QUALITY } from '../E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin/art.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const CAP = 0.20; // this set's hard cap (estimate about $0.07)
const EST = { building: 0.02, room: 0.020, chibi: 0.012 }; // E-0430's measured medium costs at half; the building sheet a guess on the high side
const RAW = path.join(here, 'raw'), REF = path.join(RAW, 'ref'), STATE = path.join(here, 'batches.json'), COST = path.join(here, 'cost.json');
for (const d of [RAW, REF, path.join(here, 'prompts')]) fs.mkdirSync(d, { recursive: true });
const KEY = (process.env.OPENAI_API_KEY || fs.readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1] || '').trim().replace(/^["']|["']$/g, '');

// ---- the Port, in E-0430 data.mjs's row shape (r(name, short, role, left, centre, right, icon, cloth, clothOn, more)) ----
const same = (shape) => `, the same ${shape} in every tier`;
const ROW = {
  key: 'Port', short: 'the Port',
  name: 'the Port, the company\'s own indoor dock where its shipwrights build, berth and load the company\'s ships',
  left: 'a stack of crates, barrels and coiled ropes beside a wooden cargo crane with a hanging net',
  centre: 'a small single-masted sailing ship berthed in a water channel that runs along the back wall, behind the stone edge of the quay, its mast and furled sail rising high, a gangplank down to the quay' + same('one berthed ship'),
  right: 'a shipwright\'s bench with planks, a mallet and a pot of tar, and a ship\'s wheel and an anchor leaning on the right wall, all standing on the floor line',
  icon: 'a small single-masted sailing ship on a strip of water beside a short plank quay, a barrel and a coil of rope on the quay',
  cloth: 'sea green', clothOn: 'the furled sail, the pennant on the mast and the awning over the bench',
  extra: 'The plank and stone quay is the standing floor and runs across the whole bottom of the room; the water is only the channel behind the quay edge, along the back wall.',
  places: ['above', 'below'],
};
const placeRow = (b, place) => ({ ...b, place, clothOn: place === 'below' ? b.clothOn.replace(/the curtains|curtains/g, 'wall hangings') : b.clothOn });

// ---- the building sheet: v5/scripts/building-subjects.json's shape, and gen-building-sheets.mjs promptOf verbatim ----
const SUBJ = {
  subject: 'the Port, a mercenary company\'s own dock, where its shipwrights build, berth and load the company\'s ships.',
  anchors: 'the water slip with its ship along the top wall, the cargo stacks along the left wall, the shipwright\'s bench along the right wall',
  t1: 'a humble jetty: a narrow slip of water along the top wall with a rowing boat tied up, a plank pier, a few barrels and a coil of rope, a plain workbench.',
  t2: 'a timber dockyard: a single-masted boat in the slip, a wooden cargo crane with a net, stacked crates and barrels, a shipwright\'s bench with planks and a pot of tar.',
  t3: 'a stone quay around the slip: a two-masted ship berthed, a bigger crane, rows of cargo under a striped awning, racks of oars and coiled rope, a chest of sailor charms.',
  t4: 'a grand harbour hall of polished stone: a fine three-masted ship with sea green sails in the slip, gilded lanterns, a tea-chest cargo stack, a brass ship\'s wheel and anchor on display, a captain\'s map table.',
};
const promptOf = b => `Use: an upgrade sheet for one building in a fantasy colony-management game: the same building at its four upgrade tiers, as four tiles for the base grid.
Layout: a 2x2 grid of four equal square panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel seen straight from above like RimWorld, a roofless cutaway showing the walls, floor and furniture inside. The outer walls run along the panel's edges, filling it, with the door in the bottom wall.
Subject: ${b.subject} No people or animals.
Keep the same in all four panels: the footprint, the door position and the layout of the main pieces (${b.anchors}). Each tier keeps what the tier before it had, upgraded, and adds more.
Tier 1: ${b.t1}
Tier 2: ${b.t2}
Tier 3: ${b.t3}
Tier 4: ${b.t4}
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

const price = (u) => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const api = async (p, init = {}) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
      if (!r.ok) { const t = await r.text(); throw new Error(`${p} ${r.status} ${t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')}`); }
      return init.raw ? Buffer.from(await r.arrayBuffer()) : await r.text();
    } catch (e) { if (i >= 3) throw e; await new Promise((res) => setTimeout(res, 5000 * (i + 1))); }
  }
};
const upload = async (buf, name, type, purpose) => {
  const fd = new FormData(); fd.append('purpose', purpose); fd.append('file', new Blob([buf], { type }), name);
  return JSON.parse(await api('files', { method: 'POST', body: fd })).id;
};
const readJ = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);
const state = () => readJ(STATE, { refs: {}, batches: [] });
const spent = () => readJ(COST, []).reduce((a, c) => a + (c.cost || 0), 0);

function requests() {
  const out = [], body = (prompt, size) => ({ model: MODEL, prompt, size, quality: QUALITY, n: 1, output_format: 'png' });
  out.push({ id: 'building-port', stage: 1, kind: 'building', endpoint: '/v1/images/generations', body: body(promptOf(SUBJ), '1024x1024') });
  for (const place of ROW.places) out.push({ id: `room-port-${place}`, stage: 1, kind: 'room', endpoint: '/v1/images/generations', body: body(T.room(MERC, placeRow(ROW, place)), '3072x2592') });
  out.push({ id: 'chibi-port', stage: 2, kind: 'chibi', endpoint: '/v1/images/edits', ref: path.join(REF, `room-port-${ROW.places[0]}.png`), body: body(T.chibi(MERC, placeRow(ROW, ROW.places[0])), '1536x1024') });
  for (const r of out) {
    const pf = path.join(here, 'prompts', r.id + '.txt');
    if (fs.existsSync(pf)) r.body.prompt = fs.readFileSync(pf, 'utf8'); else fs.writeFileSync(pf, r.body.prompt);
  }
  return out;
}

function makeRef(id) { // E-0430: the room sheet scaled to 1536 wide
  const src = path.join(RAW, id + '.png'), dst = path.join(REF, id + '.png');
  if (!fs.existsSync(dst)) execFileSync('python3', ['-c', `from PIL import Image; im=Image.open(${JSON.stringify(src)}).convert('RGBA'); w,h=im.size; im.resize((1536, round(h*1536/w)), Image.LANCZOS).save(${JSON.stringify(dst)})`]);
}

async function submit(reqs) {
  const st = state(), pending = new Set(st.batches.filter((b) => !b.saved).flatMap((b) => b.ids));
  reqs = reqs.filter((r) => !pending.has(r.id));
  const est = reqs.reduce((a, r) => a + EST[r.kind], 0), pend = st.batches.filter((b) => !b.saved).reduce((a, b) => a + (b.est || 0), 0);
  console.log(`requests ${reqs.length}, estimate $${est.toFixed(3)}; spent $${spent().toFixed(3)}, pending est $${pend.toFixed(3)}, cap $${CAP}`);
  if (!reqs.length) return;
  if (spent() + pend + est > CAP) { console.error('over the cap: not submitted'); process.exit(1); }
  for (const endpoint of ['/v1/images/generations', '/v1/images/edits']) {
    const part = reqs.filter((r) => r.endpoint === endpoint); if (!part.length) continue;
    const lines = [];
    for (const r of part) {
      if (r.ref) {
        if (!st.refs[r.ref]) { st.refs[r.ref] = await upload(fs.readFileSync(r.ref), path.basename(r.ref), 'image/png', 'vision'); fs.writeFileSync(STATE, JSON.stringify(st, null, 1)); }
        r.body.images = [{ file_id: st.refs[r.ref] }];
      }
      lines.push(JSON.stringify({ custom_id: r.id, method: 'POST', url: endpoint, body: r.body }));
    }
    const fileId = await upload(Buffer.from(lines.join('\n') + '\n'), `e0476-${endpoint.split('/').pop()}.jsonl`, 'application/jsonl', 'batch');
    const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input_file_id: fileId, endpoint, completion_window: '24h' }) }));
    st.batches.push({ id: b.id, endpoint, ids: part.map((r) => r.id), est: +part.reduce((a, r) => a + EST[r.kind], 0).toFixed(3), at: new Date().toISOString(), saved: false });
    fs.writeFileSync(STATE, JSON.stringify(st, null, 1));
    console.log('submitted', endpoint, part.length, b.id);
  }
}

async function poll() {
  const st = state(); let open = 0;
  for (const bt of st.batches.filter((b) => !b.saved)) {
    const b = JSON.parse(await api('batches/' + bt.id));
    if (!['completed', 'failed', 'expired', 'cancelled'].includes(b.status)) { open++; console.log(bt.id, b.status, JSON.stringify(b.request_counts)); continue; }
    let saved = 0, failed = 0, cost = 0;
    const log = readJ(COST, []);
    if (b.output_file_id) {
      const buf = await api(`files/${b.output_file_id}/content`, { raw: true });
      for (let s = 0; s < buf.length;) {
        let e = buf.indexOf(10, s); if (e < 0) e = buf.length;
        const line = buf.subarray(s, e).toString('utf8'); s = e + 1;
        if (!line.trim()) continue;
        const o = JSON.parse(line), body = o.response?.body;
        if (!body?.data) { failed++; fs.appendFileSync(path.join(here, 'errors.jsonl'), JSON.stringify({ id: o.custom_id, batch: bt.id, error: body?.error ?? o.error ?? o.response?.status_code }) + '\n'); continue; }
        fs.writeFileSync(path.join(RAW, o.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
        const c = price(body.usage) / 2; cost += c; saved++;
        log.push({ at: new Date().toISOString(), id: o.custom_id, batch: bt.id, usage: body.usage ?? null, cost: +c.toFixed(5) });
      }
    }
    if (b.error_file_id) {
      const err = (await api(`files/${b.error_file_id}/content`, { raw: true })).toString('utf8');
      fs.appendFileSync(path.join(here, 'errors.jsonl'), err); failed += err.split('\n').filter(Boolean).length;
    }
    fs.writeFileSync(COST, JSON.stringify(log, null, 1));
    bt.saved = true; bt.status = b.status; bt.result = { saved, failed, cost: +cost.toFixed(4) }; fs.writeFileSync(STATE, JSON.stringify(st, null, 1));
    console.log(bt.id, b.status, 'saved', saved, 'failed', failed, '$' + cost.toFixed(4));
  }
  console.log('open batches', open, 'spent $' + spent().toFixed(4));
}

const [mode, ...rest] = process.argv.slice(2);
const has = (id) => fs.existsSync(path.join(RAW, id + '.png'));
if (mode === 'dry') {
  const all = requests();
  if (rest[0]) console.log(all.find((x) => x.id === rest[0]).body.prompt);
  else { for (const r of all) console.log(r.stage, r.id, r.body.size, r.body.quality, r.body.model, r.ref ? path.basename(r.ref) : ''); console.log(all.length, 'requests, est $' + all.reduce((a, r) => a + EST[r.kind], 0).toFixed(3)); }
} else if (mode === 'submit') {
  const stage = +rest[0], all = requests().filter((r) => r.stage === stage && !has(r.id));
  const ready = all.filter((r) => stage !== 2 || has(path.basename(r.ref, '.png')));
  if (stage === 2) for (const r of ready) makeRef(path.basename(r.ref, '.png'));
  await submit(ready);
} else if (mode === 'poll') await poll();
else if (mode === 'cost') console.log('spent $' + spent().toFixed(4), 'of cap $' + CAP);
else console.error('usage: node gen.mjs dry [id] | submit 1|2 | poll | cost');
