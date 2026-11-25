// E-0404 round 2 (D-1103 point 341): the designer found ~11 enemy types a LOCATION too wide ("we dont want relaly out of place ones"; 2-5 in
// all). Sonnet narrows its own round-1 list (out/) to the 1-4 that fit the LOCATION best as painted. Writes narrow/<dir>.json. node narrow.mjs [limit]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url)), V5 = join(HERE, '..', '..', 'v5', 'src', 'engine', 'data');
const L = JSON.parse(readFileSync(join(V5, 'locations.json'), 'utf8')).locations;
const FOES = JSON.parse(readFileSync(join(V5, 'foes.json'), 'utf8')).types, LOOK = Object.fromEntries(FOES.map(f => [f.name, f.look]));
const limit = Number(process.argv[2]) || L.length, OUT = join(HERE, 'narrow'), file = (d, l) => join(HERE, d, `${l.dir.replace('/', '__')}.json`);

const prompt = (loc, was) => `You are helping design a fantasy mercenary game. A quest takes a squad of mercenaries through a LOCATION: a set of painted rooms. Each LOCATION was designed and painted for one enemy type, and a few other enemy types may be fought there too.

LOCATION: ${loc.name} (${loc.type}), painted for ${loc.enemy}: ${LOOK[loc.enemy]}.
Rooms:
${loc.rooms.map(r => `- ${r.name} (${r.cover})`).join('\n')}
Things in the rooms: ${loc.curios.map(c => c.name).join(', ')}.

Candidate enemy types:
${was.map(e => `- ${e}: ${LOOK[e]}`).join('\n')}

Pick the 1 to 4 candidates that belong here most naturally, the ones a player would expect to meet in this exact place as painted. Pick fewer when only one or two truly fit.

Answer with JSON only: {"enemies": ["..."], "note": "one short sentence on the choice"}. Use the names exactly as listed above.`;

const call = text => new Promise((ok, no) => {
  const ch = execFile('claude', ['-p', '--model', 'sonnet', '--tools', ''], { maxBuffer: 1 << 20, timeout: 180000 }, (e, out) => (e ? no(e) : ok(out)));
  ch.stdin.end(text);
});

mkdirSync(OUT, { recursive: true });
const todo = L.slice(0, limit).filter(l => !existsSync(file('narrow', l)));
let i = 0, bad = 0;
async function worker() {
  while (i < todo.length) {
    const loc = todo[i++], was = JSON.parse(readFileSync(file('out', loc), 'utf8')).enemies;
    for (let a = 0; a < 2; a++) {
      try {
        const raw = await call(prompt(loc, was)), m = raw.match(/\{[^{}]*\}/), j = m && JSON.parse(m[0]);
        const enemies = [...new Set((j?.enemies ?? []).filter(e => was.includes(e)))];
        if (enemies.length < 1 || enemies.length > 4) throw new Error(`got ${j?.enemies}`);
        writeFileSync(file('narrow', loc), JSON.stringify({ location: loc.name, type: loc.type, home: loc.enemy, enemies, note: j?.note ?? '', was }, null, 1) + '\n');
        console.log(`${loc.dir}: ${enemies.join(', ')}`);
        break;
      } catch (e) { if (a) { bad++; console.error(`${loc.dir}: FAILED ${e.message.slice(0, 200)}`); } }
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`done ${todo.length - bad}/${todo.length}`);
