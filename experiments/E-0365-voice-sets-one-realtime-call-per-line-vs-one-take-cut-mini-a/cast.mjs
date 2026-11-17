// E-0365 round 3: the same two voices (cedar, coral) acted as different characters: cast.json's entries by archetype, voice way and
// temperament, each with its own lines and cues, one call per item on the full model.   node cast.mjs   (CONC=6, REDO=1)
// Out: raw/cast/<tag>--<voice>/<n>.wav + .json; cost.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { voice, cost, trim, wav } from './sampler.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), CAST = process.env.CAST || 'cast.json', C = JSON.parse(fs.readFileSync(path.join(here, CAST), 'utf8'));
const OUT = CAST === 'cast.json' ? 'cast' : CAST.replace(/\.json$/, '');
export const slug = t => t.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
export const castFor = (e, g) => ({ direction: (e[g]?.direction || e.direction).replace(/^G/, `an adult ${g}`), items: e[g]?.items || e.items });
const jobs = [];
for (const cat of C.categories) for (const e of cat.entries) for (const [v, g] of C.voices) {
  const { direction, items } = castFor(e, g);
  items.forEach(([line, cue], n) => jobs.push({ dir: `${slug(e.tag)}--${v}`, n, voice: v, line,
    sys: e.mode === 'described'
      ? `You are a voice actor recording one wordless game sound. Voice ${direction}. Always an adult voice. Normal, even volume, never whispering. `
        + 'The user gives a stage direction in square brackets. Make only that sound, once: no words at all, never read the direction aloud, nothing before or after it.'
      : `You are a voice actor recording one game line. Voice ${direction}. Always an adult voice. Normal, even speaking volume, never whispering. `
        + 'Say only the line the user gives, exactly as written, once: nothing before it, nothing after it, no comments. '
        + (C.allSounds || n >= 2 ? 'It is a short sound, acted, not read as a word. ' : '') + `How to act it (never read this aloud): ${cue}.` }));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.join(here, 'raw', OUT), todo = jobs.filter(j => process.env.REDO || !fs.existsSync(path.join(out, j.dir, `${j.n}.json`)));
  const costFile = path.join(here, 'cost.json'), ledger = JSON.parse(fs.readFileSync(costFile, 'utf8'));
  let next = 0, spent = 0;
  const worker = async () => {
    while (next < todo.length) {
      const j = todo[next++], dir = path.join(out, j.dir); fs.mkdirSync(dir, { recursive: true });
      try {
        const v = await voice(j), usd = cost(v.usage), clip = trim(v.pcm); spent += usd;
        fs.writeFileSync(path.join(dir, `${j.n}.wav`), wav(clip));
        fs.writeFileSync(path.join(dir, `${j.n}.json`), JSON.stringify({ line: j.line, said: v.text, secs: +(clip.length / 48000).toFixed(2), usd, sys: j.sys }, null, 1));
        ledger.push({ when: new Date().toISOString(), model: 'gpt-realtime-2.1', id: `${OUT}/${j.dir}`, key: String(j.n), usd });
      } catch (e) { console.log(`${j.dir}/${j.n}`.padEnd(30), 'FAILED', String(e.message).replace(/sk-[A-Za-z0-9_-]*/g, 'sk-***')); }
    }
  };
  await Promise.all(Array.from({ length: +(process.env.CONC || 6) }, worker));
  fs.writeFileSync(costFile, JSON.stringify(ledger, null, 1));
  console.log(`${todo.length} calls, spent $${spent.toFixed(4)}`);
}
