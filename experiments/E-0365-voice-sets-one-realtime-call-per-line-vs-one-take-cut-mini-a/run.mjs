// E-0365: voice a set item by item: one realtime call per line or sound, the set's voice and direction in every call, no cutter.
//   RT_MODEL=gpt-realtime-2.1-mini|gpt-realtime-2.1 node run.mjs [ids...]   (env CONC=6 calls at once, REDO=1 redo done items; no ids = every set)
// Input: the redo's sets (this folder: sets-men, sets-women, thralls-men, thralls-women; writer-brief.md); OLD=1 reads E-0293's sets (rounds 1).
// Out of the redo: raw/redo/<id>/<key>.wav + .json.
// Each call: a fresh session, instructions = direction + that item's cue, user message = the item alone. The clip is trimmed to its
// voiced stretch (same lead-in and tail as E-0293's cutter). Out: raw/<model>/<id>/<key>.wav, raw/<model>/<id>.json; cost.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '../E-0293-voice-sets-251-archetype-and-gender-sets-on-openai-realtime-');
const KEY = process.env.OPENAI_API_KEY || fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const OLD = !!process.env.OLD, SETS = (OLD ? ['sets-men.json', 'sets-women.json'].map(f => path.join(src, f))
  : ['sets-men.json', 'sets-women.json', 'thralls-men.json', 'thralls-women.json'].map(f => path.join(here, f))).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack'];
const MODEL = process.env.RT_MODEL || 'gpt-realtime-2.1-mini';
// $ per 1M, the same rates E-0293 used (the full model's from OpenAI's price page, 2026-12-29; cost.json up to then used 2.5 and 10, about 30% too low: E-0745)
const RATE = 24000, PRICE = MODEL === 'gpt-realtime-2.1' ? { textIn: 4, textOut: 24, audioOut: 64 } : { textIn: 0.6, textOut: 2.4, audioOut: 20 };
const items = s => [...s.job, ...s.quest, ...s.thanks, ...['base', 'happy', 'angry', 'surprised', 'hurt', 'attack'].map(k => s.sounds[k])];
// E-0494 (D-1103 points 1383, 1384): the gagged dispositions' twelve items are all muffles (the designer: "their \"voices\" are just muffles"),
// read from the engine's GAGGED; each is acted as a sound, and its check is a transcript with no vowel (a word is a re-roll), not word for word.
const GAGGED = new Set([...(fs.readFileSync(path.resolve(here, '../../v5/src/engine/roster/archetypes.ts'), 'utf8').match(/GAGGED[^=]*=\s*new Set\(\[(.*?)\]\)/s)?.[1] ?? '').matchAll(/'([^']+)'/g)].map(m => m[1]));
const gagged = s => GAGGED.has(s.temperament);
const system = (s, i) => `You are a voice actor recording one game line. Voice ${s.direction}. Always an adult voice. Normal, even speaking volume, never whispering. `
  + 'Say only the line the user gives, exactly as written, once: nothing before it, nothing after it, no comments. '
  + (gagged(s) ? 'It is a short muffled sound made with the lips pressed shut, through the nose, acted, never a word. '
    : i >= 6 ? (OLD ? 'It is a short wordless sound, acted, not read as a word. ' : 'It is a short sound, acted, not read as a word. ') : '')
  + `How to act it (never read this aloud): ${s.cues[i]}.`;

function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
function voice(s, i) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`wss://api.openai.com/v1/realtime?model=${MODEL}`, { headers: { Authorization: `Bearer ${KEY}` } });
    const parts = []; let text = '';
    const timer = setTimeout(() => { ws.close(); reject(new Error('timeout')); }, 60000);
    ws.onerror = e => { clearTimeout(timer); reject(new Error('socket ' + (e.message || ''))); };
    ws.onmessage = ev => {
      const e = JSON.parse(ev.data);
      if (e.type === 'session.created') {
        ws.send(JSON.stringify({ type: 'session.update', session: { type: 'realtime', output_modalities: ['audio'], instructions: system(s, i),
          audio: { output: { voice: s.voice, format: { type: 'audio/pcm', rate: RATE } } } } }));
        ws.send(JSON.stringify({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: items(s)[i] }] } }));
        ws.send(JSON.stringify({ type: 'response.create' }));
      } else if (e.type === 'response.output_audio.delta') parts.push(Buffer.from(e.delta, 'base64'));
      else if (e.type === 'response.output_audio_transcript.delta') text += e.delta;
      else if (e.type === 'response.done') { clearTimeout(timer); ws.close(); resolve({ pcm: Buffer.concat(parts), usage: e.response.usage, text, status: e.response.status }); }
      else if (e.type === 'error') { clearTimeout(timer); ws.close(); reject(new Error(JSON.stringify(e.error).slice(0, 300))); }
    };
  });
}
const cost = u => {
  const o = u.output_token_details || {}, i = u.input_token_details || {};
  return ((u.input_tokens - (i.audio_tokens || 0)) * PRICE.textIn + (o.audio_tokens || 0) * PRICE.audioOut + (o.text_tokens || 0) * PRICE.textOut) / 1e6;
};
function trim(pcm) { // the voiced stretch, 0.06 s lead-in and 0.15 s tail (E-0293's trim)
  const s16 = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2), FR = 480, n = Math.floor(s16.length / FR), rms = [];
  for (let f = 0; f < n; f++) { let a = 0; for (let k = f * FR; k < (f + 1) * FR; k++) a += s16[k] * s16[k]; rms.push(Math.sqrt(a / FR)); }
  const loud = Math.max(1, ...rms); let f = 0, g = n - 1;
  while (f < g && rms[f] < 0.04 * loud) f++; while (g > f && rms[g] < 0.04 * loud) g--;
  const a = Math.max(0, f * FR - Math.round(0.06 * RATE)), b = Math.min(s16.length, (g + 1) * FR + Math.round(0.15 * RATE));
  return pcm.subarray(a * 2, b * 2);
}
const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

const want = process.argv.slice(2), todo = want.length ? SETS.filter(s => want.includes(s.id)) : SETS;
const tag = OLD ? (MODEL === 'gpt-realtime-2.1' ? 'full' : 'mini') : 'redo', dirOf = s => path.join(here, 'raw', tag, s.id);
const jobs = todo.flatMap(s => KEYS.map((k, i) => ({ s, i, k }))).filter(j => process.env.REDO || !fs.existsSync(path.join(dirOf(j.s), `${j.k}.json`)));
const costFile = path.join(here, 'cost.json'), ledger = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const { s, i, k } = jobs[next++], dir = dirOf(s); fs.mkdirSync(dir, { recursive: true });
    try {
      const v = await voice(s, i), usd = cost(v.usage), clip = trim(v.pcm), secs = clip.length / (RATE * 2);
      fs.writeFileSync(path.join(dir, `${k}.wav`), wav(clip));
      const line = items(s)[i], verbatim = gagged(s) ? !/[aeiou]/i.test(v.text) : i < 6 ? norm(v.text).replace(/ /g, '') === norm(line).replace(/ /g, '') : null; // E-0494: spaces aside, so a halting "Go...ing." said "Go... ing" passes
      fs.writeFileSync(path.join(dir, `${k}.json`), JSON.stringify({ id: s.id, key: k, line, said: v.text, verbatim, secs: +secs.toFixed(2), usd, usage: v.usage }, null, 1));
      ledger.push({ when: new Date().toISOString(), model: MODEL, id: s.id, key: k, usd });
      console.log(`${s.id}/${k}`.padEnd(32), `${secs.toFixed(2)} s`, `$${usd.toFixed(5)}`, verbatim === false ? `SAID "${v.text}"` : '');
    } catch (e) { console.log(`${s.id}/${k}`.padEnd(32), 'FAILED', String(e.message).replace(/sk-[A-Za-z0-9_-]*/g, 'sk-***')); }
  }
}
await Promise.all(Array.from({ length: +(process.env.CONC || 6) }, worker));
fs.writeFileSync(costFile, JSON.stringify(ledger, null, 1));
for (const s of todo) {
  const r = KEYS.map(k => { const f = path.join(dirOf(s), `${k}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; });
  fs.writeFileSync(path.join(here, 'raw', tag, `${s.id}.json`), JSON.stringify({ id: s.id, model: MODEL, usd: r.reduce((a, x) => a + (x?.usd || 0), 0),
    missing: KEYS.filter((k, i) => !r[i]), notVerbatim: r.filter(x => x && x.verbatim === false).map(x => `${x.key}: "${x.said}"`), items: r }, null, 1));
}
console.log(`${MODEL}: spent $${ledger.filter(x => x.model === MODEL).reduce((a, x) => a + x.usd, 0).toFixed(4)}`);
