// E-0365 round 2: the voice-quality sampler, per item on the full model. Each quality on a man's voice (cedar) and a woman's (coral),
// the same three items (two lines and a laugh), one call each, beside a plain baseline. Plus the onee-san "Ara, ara~" pitch fix.
//   node sampler.mjs            (env CONC=6; skips done items, REDO=1 redoes)
// Out: raw/sampler/<quality>--<voice>/<n>.wav + .json; cost.json (shared ledger).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = process.env.OPENAI_API_KEY || fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const MODEL = 'gpt-realtime-2.1', RATE = 24000, PRICE = { textIn: 2.5, textOut: 10, audioOut: 64 };

// [tag, group, the words written into the direction, men only?]
export const QUALITIES = [
  ['plain', 'baseline', 'speaking naturally, in a normal, relaxed way'],
  ['husky', 'retest', 'with a husky voice: low, warm and a little rough'],
  ['smoky', 'retest', 'with a smoky voice: dark, low and velvety'],
  ['vocal-fry', 'retest', 'with heavy vocal fry: a low, creaky crackle at the end of every phrase'],
  ['purring', 'retest', 'purring the words like a contented cat, a soft rolling rumble under the voice'],
  ['booming', 'retest', 'with a big booming voice, chest-deep and resonant, filling the room'],
  ['growl', 'new', 'with a deep, gravelly growl, the words ground out low from the chest like a beast'],
  ['old', 'new', 'as an old person in their seventies: a thin, slightly creaky, wavering old voice'],
  ['sleepy', 'new', 'sleepy and drowsy, half-yawning into the words, slow and mumbly but still clear'],
  ['drunk', 'new', 'drunk: slurring the words, sloppy and loose, a hiccup here and there'],
  ['sultry', 'new', 'sultry: low, slow and velvety, every word a teasing, intimate murmur at normal volume'],
  ['sing-song', 'new', 'sing-song: the voice bouncing up and down like a little tune on every phrase'],
  ['deadpan', 'new', 'dead flat monotone: no pitch movement at all, bored, every word on the same note'],
  ['giggly', 'new', 'giggly: laughing through the words, bubbling with little giggles'],
  ['haughty', 'new', 'haughty and superior, nose in the air, every word dripping with disdain'],
  ['shaky', 'new', 'shaky and trembling with nerves: the voice quivering and wobbling, at a normal volume'],
  ['barked', 'new', 'clipped and barked like a drill sergeant: short, hard, every word snapped off'],
  ['theatrical', 'new', 'a theatrical stage voice: projecting grandly to the back row, every word overdramatic'],
  ['whiny', 'new', 'whiny: a complaining, drawn-out, high, wheedling voice'],
  ['menacing', 'new', 'soft but menacing: calm and pleasant with a smile you can hear, cold underneath, at normal volume'],
  ['yorkshire', 'accent', 'with a strong Yorkshire (Northern English) accent'],
  ['west-country', 'accent', 'with a strong West Country (Cornish, pirate-like) accent, rolling the Rs'],
  ['welsh', 'accent', 'with a strong Welsh accent, lilting and musical'],
  ['nordic', 'accent', 'with a strong Scandinavian (Norwegian or Swedish) accent'],
  ['weary', 'thrall', 'weary and worn out: exhausted, drained, every word an effort'],
  ['gritted', 'thrall', 'through gritted teeth: tight, seething and defiant, barely holding back anger'],
  ['cowed', 'thrall', 'cowed and beaten down: flat, quiet-hearted and submissive, eyes down, but at a normal volume'],
  ['sullen', 'thrall', 'sullen: a low, grudging mumble, resentful, but every word still clear'],
];
export const VOICES = [['cedar', 'man'], ['coral', 'woman']];
export const ITEMS = [['Fine. I\'ll do it.', 'a grudging yes to a job'], ['Me? Alright, let\'s go.', 'picked for a quest: surprised, then willing'], ['Heh heh.', 'a short laugh, a wordless sound, acted']];
// the onee-san fix: her own voice and direction, two cue wordings, two takes each
const SETS = JSON.parse(fs.readFileSync(path.resolve(here, '../E-0293-voice-sets-251-archetype-and-gender-sets-on-openai-realtime-/sets-women.json'), 'utf8'));
const onee = SETS.find(s => s.id === 'onee-san--woman');
export const ARA = [
  ['ara-notes', "sing 'Ara, ara~' as two falling notes: the 'A' high and the 'ra' low, then again the 'A' high and the 'ra' low. Both 'ara's fall, like two sighs going down; the first one never rises. Slow, sweet and teasing"],
  ['ara-mymy', "the classic Japanese onee-san 'ara ara' (あらあら), said like a teasing 'my, my': each 'ara' starts high and drops, high-low, high-low, never low-high. Slow, amused and motherly"],
];
const ARA_LINES = ['Ara, ara~', 'Ara, ara~ Mine?'];

const jobs = [];
for (const [tag, , words, menOnly] of QUALITIES) for (const [voice, g] of VOICES) {
  if (menOnly && g !== 'man') continue;
  ITEMS.forEach(([line, cue], n) => jobs.push({ dir: `${tag}--${voice}`, n, voice, line,
    sys: `You are a voice actor recording one game line. Voice an adult ${g}, ${words}. Always an adult voice. Normal, even speaking volume, never whispering. `
      + 'Say only the line the user gives, exactly as written, once: nothing before it, nothing after it, no comments. '
      + (n === 2 ? 'It is a short wordless sound, acted, not read as a word. ' : '') + `How to act it (never read this aloud): ${cue}.` }));
}
for (const [tag, cue] of ARA) ARA_LINES.forEach((line, li) => [0, 1].forEach(take => jobs.push({ dir: `${tag}--marin`, n: li * 2 + take, voice: onee.voice, line,
  sys: `You are a voice actor recording one game line. Voice ${onee.direction}. Always an adult voice. Normal, even speaking volume, never whispering. `
    + 'Say only the line the user gives, exactly as written, once: nothing before it, nothing after it, no comments. '
    + `How to act it (never read this aloud): ${cue}${li ? ", then a pleased 'Mine?'" : ''}.` })));

export function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
export function voice(j) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`wss://api.openai.com/v1/realtime?model=${MODEL}`, { headers: { Authorization: `Bearer ${KEY}` } });
    const parts = []; let text = '';
    const timer = setTimeout(() => { ws.close(); reject(new Error('timeout')); }, 60000);
    ws.onerror = e => { clearTimeout(timer); reject(new Error('socket ' + (e.message || ''))); };
    ws.onmessage = ev => {
      const e = JSON.parse(ev.data);
      if (e.type === 'session.created') {
        ws.send(JSON.stringify({ type: 'session.update', session: { type: 'realtime', output_modalities: ['audio'], instructions: j.sys,
          audio: { output: { voice: j.voice, format: { type: 'audio/pcm', rate: RATE } } } } }));
        ws.send(JSON.stringify({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: j.line }] } }));
        ws.send(JSON.stringify({ type: 'response.create' }));
      } else if (e.type === 'response.output_audio.delta') parts.push(Buffer.from(e.delta, 'base64'));
      else if (e.type === 'response.output_audio_transcript.delta') text += e.delta;
      else if (e.type === 'response.done') { clearTimeout(timer); ws.close(); resolve({ pcm: Buffer.concat(parts), usage: e.response.usage, text }); }
      else if (e.type === 'error') { clearTimeout(timer); ws.close(); reject(new Error(JSON.stringify(e.error).slice(0, 300))); }
    };
  });
}
export const cost = u => {
  const o = u.output_token_details || {}, i = u.input_token_details || {};
  return ((u.input_tokens - (i.audio_tokens || 0)) * PRICE.textIn + (o.audio_tokens || 0) * PRICE.audioOut + (o.text_tokens || 0) * PRICE.textOut) / 1e6;
};
export function trim(pcm) {
  const s16 = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2), FR = 480, n = Math.floor(s16.length / FR), rms = [];
  for (let f = 0; f < n; f++) { let a = 0; for (let k = f * FR; k < (f + 1) * FR; k++) a += s16[k] * s16[k]; rms.push(Math.sqrt(a / FR)); }
  const loud = Math.max(1, ...rms); let f = 0, g = n - 1;
  while (f < g && rms[f] < 0.04 * loud) f++; while (g > f && rms[g] < 0.04 * loud) g--;
  return pcm.subarray(Math.max(0, f * FR - Math.round(0.06 * RATE)) * 2, Math.min(s16.length, (g + 1) * FR + Math.round(0.15 * RATE)) * 2);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.join(here, 'raw', 'sampler'), todo = jobs.filter(j => process.env.REDO || !fs.existsSync(path.join(out, j.dir, `${j.n}.json`)));
  const costFile = path.join(here, 'cost.json'), ledger = JSON.parse(fs.readFileSync(costFile, 'utf8'));
  let next = 0, spent = 0;
  const worker = async () => {
    while (next < todo.length) {
      const j = todo[next++], dir = path.join(out, j.dir); fs.mkdirSync(dir, { recursive: true });
      try {
        const v = await voice(j), usd = cost(v.usage), clip = trim(v.pcm); spent += usd;
        fs.writeFileSync(path.join(dir, `${j.n}.wav`), wav(clip));
        fs.writeFileSync(path.join(dir, `${j.n}.json`), JSON.stringify({ line: j.line, said: v.text, secs: +(clip.length / (RATE * 2)).toFixed(2), usd, sys: j.sys }, null, 1));
        ledger.push({ when: new Date().toISOString(), model: MODEL, id: `sampler/${j.dir}`, key: String(j.n), usd });
        const odd = j.n < 2 && !j.dir.startsWith('ara') && v.text.toLowerCase().replace(/[^a-z]/g, '') !== j.line.toLowerCase().replace(/[^a-z]/g, '');
        if (odd) console.log(`${j.dir}/${j.n}`.padEnd(26), `SAID "${v.text}"`);
      } catch (e) { console.log(`${j.dir}/${j.n}`.padEnd(26), 'FAILED', String(e.message).replace(/sk-[A-Za-z0-9_-]*/g, 'sk-***')); }
    }
  };
  await Promise.all(Array.from({ length: +(process.env.CONC || 6) }, worker));
  fs.writeFileSync(costFile, JSON.stringify(ledger, null, 1));
  console.log(`${todo.length} calls, spent $${spent.toFixed(4)}`);
}
