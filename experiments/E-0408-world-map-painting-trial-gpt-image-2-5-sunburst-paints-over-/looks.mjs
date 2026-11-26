// E-0408 round 4 (D-1103 point 459): for each of the 230 LOCATIONs, Sonnet (claude -p, one call per LOCATION, single shot) gives its
// biome on the world map and a plain map look of 2 to 4 words ("icy castle", "spider-infested forest"). Writes looks/<dir>.json;
// skips LOCATIONs already done.   node looks.mjs [limit]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url)), V5 = join(HERE, '..', '..', 'v5', 'src', 'engine', 'data');
const L = JSON.parse(readFileSync(join(V5, 'locations.json'), 'utf8')).locations;
const FOES = JSON.parse(readFileSync(join(V5, 'foes.json'), 'utf8')).types;
const limit = Number(process.argv[2]) || L.length, OUT = join(HERE, 'looks');
export const BIOMES = {
  plains: 'open grassland', forest: 'temperate forest', jungle: 'hot dense jungle', riverlands: 'farmland and meadows with rivers',
  savanna: 'dry grassland with lone trees', hills: 'rolling hills', mountains: 'high rocky mountains', waterside: 'sea coast and beaches',
  marsh: 'marsh, swamp and bog', taiga: 'snowy pine forest', tundra: 'snow and ice', desert: 'sand desert', volcanic: 'volcanic rock and lava',
};

const prompt = loc => {
  const foe = FOES.find(f => f.name === loc.enemy);
  return `You are helping paint the world map of a fantasy mercenary game. Each quest place is a spot on one big painted map of a continent, seen from high above. For the place below, say which land it sits in and what it looks like on the map.

Place: ${loc.name} (${loc.type}), home of ${loc.enemy}${foe?.look ? ` (${foe.look})` : ''}.
Its rooms: ${loc.rooms.map(r => r.name).join(', ')}.
Things there: ${loc.curios.map(c => c.name).join(', ')}.

Lands on the map:
${Object.entries(BIOMES).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

1. biome: the one land above where this place most naturally sits, judging by its rooms and things.
2. look: what a painter shows for this place on the map, in 2 to 4 plain everyday words, so anyone can picture it at a glance. Say the kind of place, and its dwellers' mark when it shows from above. Examples of the style: "icy castle", "spider-infested forest", "sunken temple in a swamp", "burning forest", "statue garden", "goblin war camp", "haunted ruined chapel".

Answer with JSON only: {"biome": "...", "look": "..."}`;
};

const call = text => new Promise((ok, no) => {
  const ch = execFile('claude', ['-p', '--model', 'sonnet', '--tools', ''], { maxBuffer: 1 << 20, timeout: 180000 }, (e, out) => (e ? no(e) : ok(out)));
  ch.stdin.end(text);
});

if (import.meta.url === 'file://' + process.argv[1]) {
  mkdirSync(OUT, { recursive: true });
  const todo = L.slice(0, limit).filter(l => !existsSync(join(OUT, `${l.dir.replace('/', '__')}.json`)));
  let i = 0, bad = 0;
  async function worker() {
    while (i < todo.length) {
      const loc = todo[i++], f = join(OUT, `${loc.dir.replace('/', '__')}.json`);
      for (let a = 0; a < 3; a++) {
        try {
          const raw = await call(prompt(loc)), m = raw.match(/\{[^{}]*\}/), j = m && JSON.parse(m[0]);
          const words = (j?.look || '').trim().split(/\s+/).length;
          if (!BIOMES[j?.biome] || words < 2 || words > 5) throw new Error('bad answer: ' + raw.slice(0, 120));
          writeFileSync(f, JSON.stringify({ location: loc.name, type: loc.type, enemy: loc.enemy, biome: j.biome, look: j.look.trim() }, null, 1) + '\n');
          console.log(`${loc.dir}: ${j.biome} | ${j.look}`);
          break;
        } catch (e) { if (a === 2) { bad++; console.error(`${loc.dir}: FAILED ${e.message.slice(0, 200)}`); } }
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  console.log(`done ${todo.length - bad}/${todo.length}`);
}
