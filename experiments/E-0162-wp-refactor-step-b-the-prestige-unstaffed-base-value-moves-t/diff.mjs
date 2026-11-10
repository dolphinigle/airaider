// E-0162: what moved between the step-A golden (E-0161, git e6ceaeba:v5/test/wp-golden.json) and the step-B golden (standingBase 0.1).
// node diff.mjs <old.json> <new.json>
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map(f => JSON.parse(readFileSync(f, 'utf8')));
const paths = (x, y, p = '', out = []) => {
  const isO = v => v && typeof v === 'object' && !Array.isArray(v);
  if (isO(x) && isO(y)) { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) paths(x[k], y[k], p ? `${p}.${k}` : k, out); }
  else if (JSON.stringify(x) !== JSON.stringify(y)) out.push([p, x, y]);
  return out;
};
for (const seed of Object.keys(a.seeds)) {
  const wa = a.seeds[seed].weeks, wb = b.seeds[seed].weeks;
  const diffWeeks = Object.keys(wa).map(Number).sort((x, y) => x - y).filter(w => ['start', 'end', 'done'].some(k => wa[w].hash[k] !== wb[w]?.hash[k]));
  const first = diffWeeks[0];
  const firstKind = first == null ? null : ['start', 'end', 'done'].find(k => wa[first].hash[k] !== wb[first].hash[k]);
  console.log(`seed ${seed}: ${diffWeeks.length} of ${Object.keys(wa).length} weeks differ; first: week ${first} ${firstKind}`);
  for (const w of [1, 2, 5, 10, 20, 40, 60]) {
    const fa = wa[w]?.full, fb = wb[w]?.full;
    if (!fa || !fb) continue;
    const kinds = ['start', 'end', 'done'].filter(k => wa[w].hash[k] !== wb[w].hash[k]);
    if (!kinds.length) { console.log(`  week ${w}: identical`); continue; }
    const ps = paths(fa[kinds[0]], fb[kinds[0]]);
    const by = {};
    for (const [p] of ps) { const k = p.replace(/^buildings\.([^.]+)\.(\w+)$/, 'buildings.$1.$2').replace(/^mercs\.[^.]+\./, 'mercs.*.').replace(/\[\d+\]/g, '[]'); by[k] = (by[k] ?? 0) + 1; }
    const lib = ps.filter(([p]) => /^(buildings\.(Library|Garden|Colosseum|Armory|Museum|Guild Hall|Salon|Zoo)\.output|prestige\.(held|sources))/.test(p)).slice(0, 6);
    console.log(`  week ${w} ${kinds[0]}: ${ps.length} paths differ; ${Object.keys(by).slice(0, 6).join(', ')}${lib.length ? '\n    ' + lib.map(([p, x, y]) => `${p}: ${JSON.stringify(x)} -> ${JSON.stringify(y)}`).join('\n    ') : ''}`);
  }
}
