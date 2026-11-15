// E-0291: voice each sample merc's six barks in ONE request per route, save the clip and the usage.
//   node voice.mjs [tts|audio|rt|all] [merc ids...]   ->  raw/<route>/<id>.wav, raw/<route>/<id>.json (usage), cost.json
// Routes (OpenAI's own docs, 2026-11-16):
//   tts   gpt-4o-mini-tts on /v1/audio/speech: reads the text verbatim; `instructions` steer tone. Shuts down 2027-01-06.
//   audio gpt-audio-1.5 on /v1/chat/completions with audio output: a chat model told to read the lines exactly.
//   rt    gpt-realtime-2.1-mini on the Realtime websocket: OpenAI's named replacement for the TTS models.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const MERCS = JSON.parse(fs.readFileSync(path.join(here, process.env.MERCS || 'mercs.json'), 'utf8')); // MERCS=voices.json for the voice sampler
// $ per 1M tokens, from https://developers.openai.com/api/docs/pricing (2026-11-16)
const PRICE = {
  'gpt-4o-mini-tts': { textIn: 0.6, audioOut: 12 },
  'gpt-audio-1.5': { textIn: 2.5, textOut: 10, audioOut: 64 },
  'gpt-realtime-2.1-mini': { textIn: 0.6, textOut: 2.4, audioOut: 20 },
  // gpt-realtime-2.1: audio out $64 (pricing page); its text rates were not on the page we read: gpt-audio-1.5's $2.50 / $10 assumed
  'gpt-realtime-2.1': { textIn: 2.5, textOut: 10, audioOut: 64 },
};
const GAP = 'Leave a clear one-second silence between lines.';
const script = m => m.lines.map(l => l.text).join('\n\n');
const direction = m => `${m.voiceNote} ${GAP}`;
const exact = m => `You are a voice actor recording game lines. ${m.voiceNote} Read the lines the user gives, exactly as written, word for word, in order, each once. Say nothing else: no greeting, no numbers, no comments. ${GAP}`;

function wavFromPcm(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function tts(m) {
  const r = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: m.voice, input: script(m), instructions: direction(m), response_format: 'pcm', stream_format: 'sse' }),
  });
  if (!r.ok) throw new Error(`tts ${r.status} ${(await r.text()).slice(0, 300)}`);
  const parts = []; let usage = null;
  for (const line of (await r.text()).split('\n')) {
    if (!line.startsWith('data:')) continue;
    if (line.includes('[DONE]')) continue;
    const e = JSON.parse(line.slice(5));
    if (e.type === 'speech.audio.delta') parts.push(Buffer.from(e.audio, 'base64'));
    if (e.type === 'speech.audio.done') usage = e.usage;
  }
  return { model: 'gpt-4o-mini-tts', pcm: Buffer.concat(parts), usage, text: null };
}

async function audio(m) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-audio-1.5', modalities: ['text', 'audio'], audio: { voice: m.voice, format: 'pcm16' },
      messages: [{ role: 'system', content: exact(m) }, { role: 'user', content: script(m) }] }),
  });
  if (!r.ok) throw new Error(`audio ${r.status} ${(await r.text()).slice(0, 300)}`);
  const j = await r.json(), a = j.choices[0].message.audio;
  return { model: 'gpt-audio-1.5', pcm: Buffer.from(a.data, 'base64'), usage: j.usage, text: a.transcript };
}

function rt(m) {
  return new Promise((resolve, reject) => {
    const RT = process.env.RT_MODEL || 'gpt-realtime-2.1-mini'; // RT_MODEL=gpt-realtime-2.1 for the full model
    const ws = new WebSocket(`wss://api.openai.com/v1/realtime?model=${RT}`, { headers: { Authorization: `Bearer ${KEY}` } });
    const parts = []; let text = '';
    const timer = setTimeout(() => { ws.close(); reject(new Error('rt timeout')); }, 90000);
    ws.onerror = e => { clearTimeout(timer); reject(new Error('rt socket error ' + (e.message || ''))); };
    ws.onmessage = ev => {
      const e = JSON.parse(ev.data);
      if (e.type === 'session.created') {
        ws.send(JSON.stringify({ type: 'session.update', session: { type: 'realtime', output_modalities: ['audio'], instructions: exact(m),
          audio: { output: { voice: m.voice, format: { type: 'audio/pcm', rate: 24000 } } } } }));
        ws.send(JSON.stringify({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: script(m) }] } }));
        ws.send(JSON.stringify({ type: 'response.create' }));
      } else if (e.type === 'response.output_audio.delta' || e.type === 'response.audio.delta') parts.push(Buffer.from(e.delta, 'base64'));
      else if (e.type === 'response.output_audio_transcript.delta' || e.type === 'response.audio_transcript.delta') text += e.delta;
      else if (e.type === 'response.done') { clearTimeout(timer); ws.close(); resolve({ model: RT, pcm: Buffer.concat(parts), usage: e.response.usage, text, status: e.response.status }); }
      else if (e.type === 'error') { clearTimeout(timer); ws.close(); reject(new Error('rt ' + JSON.stringify(e.error).slice(0, 300))); }
    };
  });
}

function cost(model, u) {
  const p = PRICE[model]; if (!u) return null;
  const d = u.input_tokens_details || u.input_token_details || u.prompt_tokens_details || {}, o = u.output_tokens_details || u.output_token_details || u.completion_tokens_details || {};
  const inTok = u.input_tokens ?? u.prompt_tokens ?? 0, outTok = u.output_tokens ?? u.completion_tokens ?? 0;
  const audioOut = o.audio_tokens ?? outTok, textOut = o.text_tokens ?? Math.max(0, outTok - audioOut), audioIn = d.audio_tokens ?? 0;
  return ((inTok - audioIn) * p.textIn + audioOut * p.audioOut + textOut * (p.textOut ?? 0)) / 1e6;
}

const ROUTES = { tts, audio, rt };
const which = process.argv[2] || 'all', ids = process.argv.slice(3);
const costFile = path.join(here, 'cost.json'), ledger = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
for (const route of which === 'all' ? Object.keys(ROUTES) : [which]) {
  fs.mkdirSync(path.join(here, 'raw', route), { recursive: true });
  for (const m of MERCS.filter(x => !ids.length || ids.includes(x.id))) {
    try {
      const out = await ROUTES[route](m), usd = cost(out.model, out.usage), secs = out.pcm.length / 48000;
      fs.writeFileSync(path.join(here, 'raw', route, `${m.id}.wav`), wavFromPcm(out.pcm));
      fs.writeFileSync(path.join(here, 'raw', route, `${m.id}.json`), JSON.stringify({ model: out.model, usage: out.usage, usd, secs, transcript: out.text, status: out.status }, null, 1));
      ledger.push({ when: new Date().toISOString(), route, model: out.model, id: m.id, secs: +secs.toFixed(2), usd });
      console.log(route, m.id, `${secs.toFixed(1)} s`, usd == null ? 'usage missing' : `$${usd.toFixed(5)}`);
    } catch (e) { console.log(route, m.id, 'FAILED', String(e.message).replace(/sk-[A-Za-z0-9_-]*/g, 'sk-***')); }
  }
}
fs.writeFileSync(costFile, JSON.stringify(ledger, null, 1));
console.log('total so far $' + ledger.reduce((a, x) => a + (x.usd || 0), 0).toFixed(4));
