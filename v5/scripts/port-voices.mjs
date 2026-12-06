// D-0785, D-0954: copy E-0365's per-item voice clips into the game: public/audio/voice/<set>/<clip>.ogg (Opus 96 kb/s, mono), plus
// voices.json (the full sets, and the missing clips of any partial one). 295 sets: 255 merc (archetype x gender) and 40 thrall
// (thrall-<temperament>--<gender>). Each set's clips are peak-normalised together to -3 dBFS, so the sets play at one loudness and a set
// keeps its own soft and loud takes.
//   node scripts/port-voices.mjs [raw folder under the experiment, default raw/redo]
//   ONLY=id,id,... ports just those sets; every other set already in public/audio/voice is kept as is and still counted in voices.json
//   (D-1103 point 1145: new sets without re-encoding the 3,540 clips in the assets repo)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const exp = path.resolve(here, '../../experiments/E-0365-voice-sets-one-realtime-call-per-line-vs-one-take-cut-mini-a');
const raw = path.join(exp, process.argv[2] || 'raw/redo'), out = path.resolve(here, '../public/audio/voice');
const KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack'];

// the clip's peak in dBFS (ffmpeg volumedetect, which reports on stderr)
const peakOf = f => Number(/max_volume: (-?[\d.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr)?.[1] ?? 0);

const ids = ['sets-men.json', 'sets-women.json', 'thralls-men.json', 'thralls-women.json'].flatMap(f => JSON.parse(fs.readFileSync(path.join(exp, f), 'utf8')).map(s => s.id));
const shipped = [], partial = {};
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
for (const id of ids) {
  const src = path.join(raw, id), dst = path.join(out, id), keys = KEYS.filter(k => fs.existsSync(path.join(src, `${k}.wav`)));
  if (only && !only.has(id)) {
    const have = KEYS.filter(k => fs.existsSync(path.join(dst, `${k}.ogg`)));
    if (have.length === KEYS.length) shipped.push(id); else partial[id] = KEYS.filter(k => !have.includes(k));
    continue;
  }
  if (!keys.length) { partial[id] = KEYS; continue; }
  const gain = -3 - Math.max(...keys.map(k => peakOf(path.join(src, `${k}.wav`))));
  fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst, { recursive: true });
  for (const k of keys) execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(src, `${k}.wav`), '-af', `volume=${gain.toFixed(2)}dB`, '-ac', '1', '-c:a', 'libopus', '-b:a', '96k', path.join(dst, `${k}.ogg`)]);
  if (keys.length === KEYS.length) shipped.push(id); else partial[id] = KEYS.filter(k => !keys.includes(k));
}
shipped.sort();
fs.writeFileSync(path.join(out, 'voices.json'), JSON.stringify({ full: shipped, silent: partial }, null, 1) + '\n');
console.log(`shipped ${shipped.length} full sets and ${Object.keys(partial).length} partial ones (${JSON.stringify(partial)}) to ${path.relative(process.cwd(), out)}`);
