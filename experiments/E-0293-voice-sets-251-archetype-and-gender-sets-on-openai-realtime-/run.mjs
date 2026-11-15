// E-0293: voice and cut the archetype x gender voice sets (D-0761 option A) on OpenAI gpt-realtime-2.1-mini.
//   node run.mjs [ids...]     (env CONC=4 parallel sets, REDO=1 regenerate even when done)
// Input: sets-men.json + sets-women.json (writer-brief.md). Per set, ONE take: job x2, quest x2, thanks x2, then six wordless sounds
// (base, happy, angry, surprised, hurt, attack). Cut (E-0291 align.mjs method): the six lines by whisper-1 word timings (a line's
// first word may sit up to 40 words ahead: a spoken preamble), the sounds from the tail at the five longest quiet runs.
// Out: raw/<id>.wav (take), raw/<id>.json (usage, transcript, cut report), raw/cut/<id>/<key>.wav; cost.json; report.json (all sets).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = process.env.OPENAI_API_KEY || fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const SETS = [...JSON.parse(fs.readFileSync(path.join(here, 'sets-men.json'), 'utf8')), ...JSON.parse(fs.readFileSync(path.join(here, 'sets-women.json'), 'utf8'))];
const KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack'];
const MODEL = process.env.RT_MODEL || 'gpt-realtime-2.1-mini'; // RT_MODEL=gpt-realtime-2.1 for the full model
// $ per 1M (pricing page 2026-11-16); the full model's text rates were not on the page read: gpt-audio-1.5's assumed
const RATE = 24000, PRICE = MODEL === 'gpt-realtime-2.1' ? { textIn: 2.5, textOut: 10, audioOut: 64 } : { textIn: 0.6, textOut: 2.4, audioOut: 20 };
const RAW = process.env.RAW || (MODEL === 'gpt-realtime-2.1' ? 'raw-full' : 'raw'); // output folder under this experiment
const items = s => [...s.job, ...s.quest, ...s.thanks, ...['base', 'happy', 'angry', 'surprised', 'hurt', 'attack'].map(k => s.sounds[k])];
const system = s => `You are a voice actor recording game lines. Voice ${s.direction}. Always an adult voice. Normal, even speaking volume, never whispering. `
  + 'Start directly with the first line: no introduction, no comments. Read the lines the user gives exactly as written, word for word, in order, each once. '
  + 'The last six items are short wordless sounds, acted, not read as words. '
  + `Leave a clear ${process.env.GAP || 'one-second'} silence between items. The cues say how to act each item; never read a cue aloud. `
  + (s.cues || []).map((c, i) => `Item ${i + 1}: ${c}.`).join(' ');

function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

function voice(s) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`wss://api.openai.com/v1/realtime?model=${MODEL}`, { headers: { Authorization: `Bearer ${KEY}` } });
    const parts = []; let text = '';
    const timer = setTimeout(() => { ws.close(); reject(new Error('timeout')); }, 120000);
    ws.onerror = e => { clearTimeout(timer); reject(new Error('socket ' + (e.message || ''))); };
    ws.onmessage = ev => {
      const e = JSON.parse(ev.data);
      if (e.type === 'session.created') {
        ws.send(JSON.stringify({ type: 'session.update', session: { type: 'realtime', output_modalities: ['audio'], instructions: system(s),
          audio: { output: { voice: s.voice, format: { type: 'audio/pcm', rate: RATE } } } } }));
        ws.send(JSON.stringify({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: items(s).join('\n\n') }] } }));
        ws.send(JSON.stringify({ type: 'response.create' }));
      } else if (e.type === 'response.output_audio.delta') parts.push(Buffer.from(e.delta, 'base64'));
      else if (e.type === 'response.output_audio_transcript.delta') text += e.delta;
      else if (e.type === 'response.done') { clearTimeout(timer); ws.close(); resolve({ pcm: Buffer.concat(parts), usage: e.response.usage, text, status: e.response.status }); }
      else if (e.type === 'error') { clearTimeout(timer); ws.close(); reject(new Error(JSON.stringify(e.error).slice(0, 300))); }
    };
  });
}
const voiceCost = u => {
  const o = u.output_token_details || {}, i = u.input_token_details || {};
  return ((u.input_tokens - (i.audio_tokens || 0)) * PRICE.textIn + (o.audio_tokens || 0) * PRICE.audioOut + (o.text_tokens || 0) * PRICE.textOut) / 1e6;
};

const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const destutter = t => t.replace(/\b([a-z]{1,2})-(?=\1)/gi, ''); // "W-whatever" -> "whatever", "Th-thanks" -> "thanks"
const words = t => destutter(t).split(/[\s-]+/).map(norm).filter(Boolean);
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a))) || (a.length >= 4 && lev(a, b) <= (a.length >= 7 ? 2 : 1));
async function cut(s, pcm) {
  const fd = new FormData();
  fd.append('file', new Blob([wav(pcm)], { type: 'audio/wav' }), 'take.wav'); fd.append('model', 'whisper-1');
  fd.append('response_format', 'verbose_json'); fd.append('timestamp_granularities[]', 'word');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
  if (!r.ok) throw new Error(`whisper ${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = await r.json(), heard = j.words.flatMap(w => words(w.word).map(x => ({ w: x, s: w.start, e: w.end })));
  const lines = items(s).slice(0, 6), spans = []; let k = 0;
  for (const line of lines) {
    const want = words(line); let first = -1, last = -1, hit = 0;
    for (const w of want) {
      const reach = first < 0 ? 40 : 4;
      for (let q = k; q < Math.min(heard.length, k + reach); q++) if (same(heard[q].w, w)) { if (first < 0) first = q; last = q; hit++; k = q + 1; break; }
    }
    spans.push(hit >= Math.ceil(want.length / 2) ? { s: heard[first].s, e: heard[last].e, hit, of: want.length } : null);
  }
  const s16 = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2), dur = s16.length / RATE, clips = [];
  const FR = 480, n = Math.floor(s16.length / FR), rms = [];
  for (let f = 0; f < n; f++) { let a = 0; for (let i = f * FR; i < (f + 1) * FR; i++) a += s16[i] * s16[i]; rms.push(Math.sqrt(a / FR)); }
  const loud = Math.max(1, ...rms), voicedIn = (a, b) => { // the voiced stretch inside [a, b] seconds, or null
    let f = Math.floor(a * RATE / FR), g = Math.min(n - 1, Math.floor(b * RATE / FR));
    while (f < g && rms[f] < 0.04 * loud) f++; while (g > f && rms[g] < 0.04 * loud) g--;
    return g - f >= 5 ? { s: f * FR / RATE, e: (g + 1) * FR / RATE, hit: 0, of: 0, gap: true } : null;
  };
  const lastFound = spans.map(Boolean).lastIndexOf(true);
  // a run of k missed lines between two found ones (or the take's start): that stretch, split at its k-1 longest quiet runs
  for (let i = 0; i < lastFound; i++) if (!spans[i]) {
    let j = i; while (!spans[j]) j++;
    const k = j - i, lo = i > 0 ? spans[i - 1].e + 0.05 : 0, hi = spans[j].s - 0.05;
    const f0 = Math.floor(lo * RATE / FR), f1 = Math.floor(hi * RATE / FR), runs = [];
    for (let f = f0; f <= f1; f++) if (rms[f] < 0.04 * loud) { let g = f; while (g <= f1 && rms[g] < 0.04 * loud) g++; if (f > f0 && g <= f1) runs.push([f, g]); f = g; }
    const cutsK = runs.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, k - 1).sort((x, y) => x[0] - y[0]);
    const edges = [lo, ...cutsK.flatMap(([f, g]) => [f * FR / RATE, g * FR / RATE]), hi];
    for (let q = 0; q < k; q++) spans[i + q] = cutsK.length === k - 1 ? voicedIn(edges[2 * q], edges[2 * q + 1]) : null;
    i = j;
  }
  spans.forEach((sp, i) => {
    if (!sp) { clips.push(null); return; }
    const prev = spans.slice(0, i).reverse().find(Boolean), next = spans.slice(i + 1).find(Boolean);
    const a = prev ? (prev.e + sp.s) / 2 : Math.max(0, sp.s - 0.15), b = next ? (sp.e + next.s) / 2 : Math.min(dur, sp.e + 0.35);
    clips.push({ a: Math.floor(a * RATE), b: Math.floor(b * RATE), words: sp.gap ? 'by gap' : `${sp.hit}/${sp.of}` });
  });
  // the tail after the last found line: its trailing missed lines, then the six sounds, split at the longest quiet runs
  const trailing = 6 - 1 - lastFound, tail = (spans[lastFound]?.e ?? 0) + 0.05, from = Math.floor(tail * RATE / FR), parts = trailing + 6;
  const peak = Math.max(1, ...rms.slice(from)), quiet = rms.map(v => v < 0.04 * peak);
  let a0 = from; while (a0 < n && quiet[a0]) a0++;
  let z = n - 1; while (z > a0 && quiet[z]) z--;
  const gaps = [];
  for (let f = a0; f <= z; f++) if (quiet[f]) { let g = f; while (g <= z && quiet[g]) g++; gaps.push([f, g]); f = g; }
  const cuts = [...gaps].sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, parts - 1).sort((x, y) => x[0] - y[0]), bounds = [a0, ...cuts.flat(), z + 1];
  for (let i = 0; i < parts; i++) {
    const lo = bounds[2 * i], hi = bounds[2 * i + 1], clip = hi == null || hi <= lo ? null : { a: Math.max(0, lo * FR - 1440), b: Math.min(s16.length, hi * FR + 2400), words: i < trailing ? 'by tail' : undefined };
    if (i < trailing) clips[lastFound + 1 + i] = clip; else clips.push(clip);
  }
  // trim each clip to its voiced stretch (the line spans run to the midpoints of the gaps: up to two seconds of silence), keeping a
  // short lead-in and tail so breaths and the end of a word stay
  for (const c of clips) if (c) {
    let f = Math.floor(c.a / FR), g = Math.min(n - 1, Math.floor((c.b - 1) / FR));
    while (f < g && rms[f] < 0.04 * loud) f++; while (g > f && rms[g] < 0.04 * loud) g--;
    if (g > f) { c.a = Math.max(c.a, f * FR - Math.round(0.06 * RATE)); c.b = Math.min(c.b, (g + 1) * FR + Math.round(0.15 * RATE)); }
  }
  return { clips, heard: j.text, whisperUsd: (j.duration / 60) * 0.006, soundGaps: gaps.length, parts };
}

// a set passes when all 12 clips exist, every spoken line is 0.4 to 5 s, every sound 0.15 to 2.5 s, and the tail had at least 5 quiet runs
function verdict(c) {
  const bad = [];
  c.clips.forEach((x, i) => {
    if (!x) { bad.push(`${KEYS[i]} missing`); return; }
    const d = (x.b - x.a) / RATE;
    if (i < 6 && (d < 0.3 || d > 3.5)) bad.push(`${KEYS[i]} ${d.toFixed(2)} s`);
    if (i >= 6 && (d < 0.15 || d > 2.5)) bad.push(`${KEYS[i]} ${d.toFixed(2)} s`);
  });
  if (c.soundGaps < c.parts - 1) bad.push(`only ${c.soundGaps} quiet runs in the sound tail`);
  return bad;
}

const want = process.argv.slice(2), todo = SETS.filter(s => !want.length || want.includes(s.id));
const costFile = path.join(here, 'cost.json'), ledger = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
fs.mkdirSync(path.join(here, RAW, 'cut'), { recursive: true });
let next = 0;
async function worker() {
  while (next < todo.length) {
    const s = todo[next++], out = path.join(here, RAW, `${s.id}.json`);
    if (!process.env.REDO && !process.env.RECUT && fs.existsSync(out) && JSON.parse(fs.readFileSync(out, 'utf8')).pass) continue;
    if (process.env.RECUT && !fs.existsSync(out)) continue;
    try {
      // RECUT=1: cut the saved take again (no new voice call); the voice cost stays as recorded
      const old = process.env.RECUT ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
      const v = old ? { pcm: fs.readFileSync(path.join(here, RAW, `${s.id}.wav`)).subarray(44), usage: null, text: old.transcript, status: old.status } : await voice(s);
      const usd = old ? old.usd : voiceCost(v.usage), c = await cut(s, v.pcm), bad = verdict(c);
      if (old) fs.rmSync(path.join(here, RAW, 'cut', s.id), { recursive: true, force: true });
      fs.writeFileSync(path.join(here, RAW, `${s.id}.wav`), wav(v.pcm));
      const dir = path.join(here, RAW, 'cut', s.id); fs.mkdirSync(dir, { recursive: true });
      c.clips.forEach((x, i) => { if (x) fs.writeFileSync(path.join(dir, `${KEYS[i]}.wav`), wav(v.pcm.subarray(x.a * 2, x.b * 2))); });
      fs.writeFileSync(out, JSON.stringify({ id: s.id, voice: s.voice, usd, whisperUsd: c.whisperUsd, secs: v.pcm.length / (RATE * 2), status: v.status,
        transcript: v.text, heard: c.heard, clips: c.clips.map((x, i) => x && { key: KEYS[i], s: +((x.b - x.a) / RATE).toFixed(2), words: x.words }), bad, pass: !bad.length }, null, 1));
      ledger.push({ when: new Date().toISOString(), model: MODEL, id: s.id, usd: (old ? 0 : usd) + c.whisperUsd, recut: !!old });
      console.log(s.id.padEnd(34), `${(v.pcm.length / (RATE * 2)).toFixed(1)} s`, `$${(usd + c.whisperUsd).toFixed(4)}`, bad.length ? 'FLAG ' + bad.join('; ') : 'ok');
    } catch (e) { console.log(s.id.padEnd(34), 'FAILED', String(e.message).replace(/sk-[A-Za-z0-9_-]*/g, 'sk-***')); }
  }
}
await Promise.all(Array.from({ length: +(process.env.CONC || 4) }, worker));
fs.writeFileSync(costFile, JSON.stringify(ledger, null, 1));
const all = SETS.map(s => { const f = path.join(here, RAW, `${s.id}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { id: s.id, missing: true }; });
fs.writeFileSync(path.join(here, `report-${RAW.replace(/\//g, "-")}.json`), JSON.stringify(all.map(r => ({ id: r.id, pass: !!r.pass, bad: r.bad || ['not run'] })), null, 1));
console.log(`passed ${all.filter(r => r.pass).length} of ${all.length}; spent $${ledger.reduce((a, x) => a + x.usd, 0).toFixed(4)}`);
