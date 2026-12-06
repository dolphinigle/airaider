// FT-074 (D-1103 point 1156): each drawn foe's look for the AI's words, so a foe's name and pronoun follow its art. From the Enemy Concepts
// data (docs/design/enemy-concepts-data.json: every type x archetype x rank row, the drawn E-0403 / E-0432 rows and the elites), kept to
// the art keys the stage draws (src/web/foe-arch.json). Writes src/engine/data/foe-looks.json: key "<type>--<archetype>[--elite|--boss]"
// (the stage's foeArchKey) -> [what it is, its gender 'man' | 'woman' | '' (a beast, a thing)]. Rerun after a new sheet is cut:
//   node scripts/port-foe-looks.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = JSON.parse(readFileSync(`${root}../docs/design/enemy-concepts-data.json`, 'utf8'));
const drawn = JSON.parse(readFileSync(`${root}src/web/foe-arch.json`, 'utf8'));
const out = {};
for (const t of data.types) for (const r of t.rows) {
  const key = `${slug(r.type)}--${slug(r.archetype)}${r.rank === 'normal' ? '' : `--${r.rank}`}`;
  if (!drawn[key]) continue;
  const g = r.gender === 'man' || r.gender === 'woman' ? r.gender : '';
  // a person's race words beside its name ("Bandit wheel-shield thug", a wolfkin): the name alone for a beast or a thing
  // E-0468's blind judge: the art's real-world look word ("Chinese falchion acolyte") is a drawing cue, never a word the game says: off
  const name = r.name.replace(/^(Nordic|Korean|Chinese|Roman|Japanese|Slavic) (.)/, (_, _w, c) => c.toUpperCase());
  const what = r.people && r.race && !name.toLowerCase().includes(r.race.toLowerCase()) ? `${name}, ${r.race}` : name;
  out[key] = [what, g];
}
writeFileSync(`${root}src/engine/data/foe-looks.json`, `${JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"')}\n`);
console.log(`${Object.keys(out).length} looks of ${Object.keys(drawn).length} drawn keys`);
