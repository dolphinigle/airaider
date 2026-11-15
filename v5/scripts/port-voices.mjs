// D-0785: copy E-0293's cut voice clips into the game: public/audio/voice/<set>/<clip>.ogg (Opus 96 kb/s, mono), from the cut check's
// clips, plus voices.json (the full sets, and the silent clips of the partial ones). Each set's clips are peak-normalised together to -3 dBFS, so the sets
// play at one loudness and a set keeps its own soft and loud takes.
//   node scripts/port-voices.mjs [raw folder under the experiment, default raw/full]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const exp = path.resolve(here, '../../experiments/E-0293-voice-sets-251-archetype-and-gender-sets-on-openai-realtime-');
const raw = path.join(exp, process.argv[2] || 'raw/full'), out = path.resolve(here, '../public/audio/voice');
const KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack'];

// the clip's peak in dBFS (ffmpeg volumedetect, which reports on stderr)
const peakOf = f => Number(/max_volume: (-?[\d.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr)?.[1] ?? 0);

// a set that never passed (E-0293: 6 of 251 after four takes) ships its good clips: a line whose own check passed, and the sounds only
// when the tail split into all six (otherwise each sound may hold its neighbour); the rest stay silent in the game
const sets = fs.readdirSync(raw).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8'))).filter(r => r.clips);
const shipped = [], partial = {};
for (const r of sets) {
  const src = path.join(raw, 'cut', r.id), dst = path.join(out, r.id), tailOk = !r.bad.some(b => /quiet runs/.test(b));
  const keys = KEYS.filter((k, i) => fs.existsSync(path.join(src, `${k}.wav`)) && !r.bad.some(b => b.startsWith(`${k} `)) && (r.pass || i < 6 || tailOk));
  if (!keys.length) continue;
  const gain = -3 - Math.max(...keys.map(k => peakOf(path.join(src, `${k}.wav`))));
  fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst, { recursive: true });
  for (const k of keys) execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(src, `${k}.wav`), '-af', `volume=${gain.toFixed(2)}dB`, '-ac', '1', '-c:a', 'libopus', '-b:a', '96k', path.join(dst, `${k}.ogg`)]);
  if (keys.length === KEYS.length) shipped.push(r.id); else partial[r.id] = KEYS.filter(k => !keys.includes(k));
}
shipped.sort();
fs.writeFileSync(path.join(out, 'voices.json'), JSON.stringify({ full: shipped, silent: partial }, null, 1) + '\n');
console.log(`shipped ${shipped.length} full sets and ${Object.keys(partial).length} partial ones (${JSON.stringify(partial)}) to ${path.relative(process.cwd(), out)}`);
