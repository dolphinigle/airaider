// Runs the accepted generator (names-spec.md section 3a) once for v6 and writes lists/made/<people>-<kind>.json: finished names by source,
// each source with its share. The game deals from these, so it needs neither the letter chain nor the list of blocked words.
//   npx tsx experiments/E-0418-…/scripts/made-lists.mts          from v5/, a few seconds; the same names every time
import { mkdirSync, readFileSync, readdirSync, writeFileSync, mkdtempSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), lists = join(here, '../lists'), v5 = join(here, '../../../v5/src/engine');
const WANTED = 12000; // more than any source but the orcs' grammars can make: the letter chains run dry at 1,000 to 3,000

// v5's code with the lists of round 6 in place of its own.
const work = mkdtempSync(join(tmpdir(), 'names-'));
mkdirSync(join(work, 'names')); mkdirSync(join(work, 'data/names'), { recursive: true });
cpSync(join(v5, 'rng.ts'), join(work, 'rng.ts'));
writeFileSync(join(work, 'package.json'), '{"type":"module"}');
writeFileSync(join(work, 'names/generate.ts'), readFileSync(join(v5, 'names/generate.ts'), 'utf8')
  .replace(/^export function makeGiven/m, 'export const drawFrom = { compound, luaName, chainName, model, passes, GEN };\nexport function makeGiven')
  .replace(/from '(\.\.\/data[^']+)'/g, "from '$1' with { type: 'json' }"));
cpSync(join(lists, 'generators.json'), join(work, 'data/names/generators.json'));
const human = Object.fromEntries(readdirSync(lists).filter(f => /^(northern|western|eastern|southern)-/.test(f)).map(f => [f.slice(0, -5), JSON.parse(readFileSync(join(lists, f), 'utf8'))]));
writeFileSync(join(work, 'data/names/human.json'), JSON.stringify(human));

const { drawFrom: d, MADE_RACES } = await import(pathToFileURL(join(work, 'names/generate.ts')).href);
const { seedRng, float } = await import(pathToFileURL(join(work, 'rng.ts')).href);
const r = seedRng(418), next = () => float(r);

mkdirSync(join(lists, 'made'), { recursive: true });
for (const race of MADE_RACES) for (const kind of ['men', 'women'] as const) {
  const g = d.GEN[race][kind], m = d.model(race, kind);
  const sources: [string, number, () => string | null][] = [
    ['comp', g.compShare ?? 0, () => d.compound(r, g.compounds, false)],
    ['lua', g.luaShare ?? 0, () => d.luaName(r, g.lua)],
    ['own', g.ownShare, () => g.own[Math.floor(next() * g.own.length)]],
  ];
  sources.push(['chain', 1 - sources.reduce((sum, s) => sum + s[1], 0), () => d.chainName(r, m)]);
  const all = new Set<string>(), out: { from: string; share: number; names: string[] }[] = [];
  for (const [from, share, draw] of sources) {
    if (share <= 0) continue;
    const names = new Set<string>();
    for (let tries = 0; tries < 400000 && names.size < WANTED * Math.max(share, 0.02); tries++) {
      const n = draw();
      if (n && !all.has(n) && d.passes(race, kind, n, from)) { names.add(n); all.add(n); }
    }
    out.push({ from, share: Math.round(share * 1000) / 1000, names: [...names].sort() });
  }
  writeFileSync(join(lists, 'made', `${race}-${kind}.json`), JSON.stringify(out));
  console.log(race, kind, out.map(o => `${o.from} ${o.share}: ${o.names.length}`).join(', '), '|', out.at(-1)!.names.filter((_, i) => i % 401 === 7).slice(0, 8).join(' '));
}
