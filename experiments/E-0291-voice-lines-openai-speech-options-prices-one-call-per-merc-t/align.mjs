// E-0291: cut a joint clip into its lines by word timings, not silence.   node align.mjs  ->  raw/<route>/cut/<id>-<n>.wav, align.json
// whisper-1 transcribes each clip with word timestamps; the script's words are matched in order, and each cut sits in the middle of the
// gap between one line's last word and the next line's first. A line whose words are not found is reported (skipped or changed).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const MERCS = JSON.parse(fs.readFileSync(path.join(here, 'mercs.json'), 'utf8'));
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const words = t => t.split(/\s+/).map(norm).filter(Boolean);
const report = {}, ledger = JSON.parse(fs.readFileSync(path.join(here, 'cost.json'), 'utf8'));

for (const route of ['tts', 'audio', 'rt']) for (const m of MERCS) {
  const src = path.join(here, 'raw', route, `${m.id}.wav`);
  if (!fs.existsSync(src)) continue;
  const wav = fs.readFileSync(src), fd = new FormData();
  fd.append('file', new Blob([wav], { type: 'audio/wav' }), `${m.id}.wav`); fd.append('model', 'whisper-1');
  fd.append('response_format', 'verbose_json'); fd.append('timestamp_granularities[]', 'word');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
  if (!r.ok) { console.log(route, m.id, 'FAILED', r.status, (await r.text()).slice(0, 200)); continue; }
  const j = await r.json(), heard = j.words.map(w => ({ w: norm(w.word), s: w.start, e: w.end })).filter(w => w.w);
  ledger.push({ when: new Date().toISOString(), route: 'align', model: 'whisper-1', id: `${route}/${m.id}`, secs: j.duration, usd: (j.duration / 60) * 0.006 });
  // match each line's words in order (greedy, tolerant of one changed word a line)
  let k = 0; const spans = [];
  for (const line of m.lines) {
    const want = words(line.text); let first = -1, last = -1, hit = 0;
    for (const w of want) {
      for (let q = k; q < Math.min(heard.length, k + 4); q++) if (heard[q].w === w) { if (first < 0) first = q; last = q; hit++; k = q + 1; break; }
    }
    spans.push(hit >= Math.ceil(want.length / 2) ? { s: heard[first].s, e: heard[last].e, hit, of: want.length } : null);
  }
  const pcm = wav.subarray(44), dur = pcm.length / 48000, rate = 24000, out = [];
  fs.mkdirSync(path.join(here, 'raw', route, 'cut'), { recursive: true });
  spans.forEach((sp, i) => {
    if (!sp) { out.push(null); return; }
    const prev = spans.slice(0, i).reverse().find(Boolean), next = spans.slice(i + 1).find(Boolean);
    const a = prev ? (prev.e + sp.s) / 2 : Math.max(0, sp.s - 0.15), b = next ? (sp.e + next.s) / 2 : Math.min(dur, sp.e + 0.35);
    const piece = pcm.subarray(Math.floor(a * rate) * 2, Math.floor(b * rate) * 2), h = Buffer.from(wav.subarray(0, 44));
    h.writeUInt32LE(36 + piece.length, 4); h.writeUInt32LE(piece.length, 40);
    fs.writeFileSync(path.join(here, 'raw', route, 'cut', `${m.id}-${i + 1}.wav`), Buffer.concat([h, piece]));
    out.push({ from: +a.toFixed(2), to: +b.toFixed(2), words: `${sp.hit}/${sp.of}` });
  });
  report[`${route}/${m.id}`] = { heard: j.text, lines: out, found: out.filter(Boolean).length, of: m.lines.length };
  console.log(route.padEnd(5), m.id.padEnd(10), `${out.filter(Boolean).length}/${m.lines.length} lines found`, out.map(o => o ? o.words : 'MISSING').join(' '));
}
fs.writeFileSync(path.join(here, 'align.json'), JSON.stringify(report, null, 1));
fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(ledger, null, 1));
console.log('total so far $' + ledger.reduce((a, x) => a + (x.usd || 0), 0).toFixed(4));
