// E-0404: for each of the 230 LOCATIONs, Sonnet (claude -p, one call per LOCATION, single shot) proposes the other enemy types that can be
// fought there as painted. Writes out/<dir>.json ({enemies, note}); skips LOCATIONs already done. node propose.mjs [limit]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url)), V5 = join(HERE, '..', '..', 'v5', 'src', 'engine', 'data');
const L = JSON.parse(readFileSync(join(V5, 'locations.json'), 'utf8')).locations;
const FOES = JSON.parse(readFileSync(join(V5, 'foes.json'), 'utf8')).types;
const NAMES = FOES.map(f => f.name), limit = Number(process.argv[2]) || L.length, OUT = join(HERE, 'out');

const prompt = loc => `You are helping design a fantasy mercenary game. A quest takes a squad of mercenaries through a LOCATION: a set of painted rooms. Each LOCATION was designed and painted for one enemy type. We now want other enemy types to be fought there too, wherever the place still looks right for them.

LOCATION: ${loc.name} (${loc.type}), painted for ${loc.enemy}.
Rooms:
${loc.rooms.map(r => `- ${r.name} (${r.cover})`).join('\n')}
Things in the rooms: ${loc.curios.map(c => c.name).join(', ')}.

Enemy types and what they look like:
${FOES.map(f => `- ${f.name}: ${f.look}`).join('\n')}

Pick every other enemy type a player would accept fighting in this LOCATION as painted: they live, lair, haunt, guard, hunt or squat there, or they have taken it over. Keep a type out when these rooms are full of things only ${loc.enemy} would build or keep, so the newcomers would look out of place.

Answer with JSON only: {"enemies": ["..."], "note": "one short sentence on the choice"}. Use the enemy names exactly as listed above, and leave ${loc.enemy} out of the list.`;

const call = text => new Promise((ok, no) => {
  const ch = execFile('claude', ['-p', '--model', 'sonnet', '--tools', ''], { maxBuffer: 1 << 20, timeout: 180000 }, (e, out) => (e ? no(e) : ok(out)));
  ch.stdin.end(text);
});

mkdirSync(OUT, { recursive: true });
const todo = L.slice(0, limit).filter(l => !existsSync(join(OUT, `${l.dir.replace('/', '__')}.json`)));
let i = 0, bad = 0;
async function worker() {
  while (i < todo.length) {
    const loc = todo[i++], f = join(OUT, `${loc.dir.replace('/', '__')}.json`);
    for (let a = 0; a < 2; a++) {
      try {
        const raw = await call(prompt(loc)), m = raw.match(/\{[\s\S]*\}/), j = m && JSON.parse(m[0]);
        const enemies = (j?.enemies ?? []).filter(e => NAMES.includes(e) && e !== loc.enemy), odd = (j?.enemies ?? []).filter(e => !NAMES.includes(e));
        writeFileSync(f, JSON.stringify({ location: loc.name, type: loc.type, home: loc.enemy, enemies, note: j?.note ?? '', odd }, null, 1) + '\n');
        console.log(`${loc.dir}: ${enemies.length} ${odd.length ? `odd ${odd}` : ''}`);
        break;
      } catch (e) { if (a) { bad++; console.error(`${loc.dir}: FAILED ${e.message.slice(0, 200)}`); } }
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`done ${todo.length - bad}/${todo.length}`);
