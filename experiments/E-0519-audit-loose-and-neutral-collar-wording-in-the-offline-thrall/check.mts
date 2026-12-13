import { strict as assert } from 'node:assert';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare';

type Look = Parameters<typeof render>[0];
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const before: Record<string, Look> = read('./raw/before.json');
const after: Record<string, Look> = read('../../v6/tools/thrall-looks/looks.json');
const { groups } = read('../../v6/tools/thrall-looks/mapping.json');
const output = new URL('./raw/prompts/', import.meta.url);
const lowFit = ' hanging low on the collarbones with clear space at the throat';
const counts = { loose: 0, neutral: 0 };
const countsByGroup: Record<string, typeof counts> = {};
const wordDeltas: Record<string, Set<number>> = { splash: new Set(), sheet: new Set() };
const words = (prompt: string) => prompt.trim().split(/\s+/u).length;

assert.deepEqual(Object.keys(before), Object.keys(after));
for (const [id, next] of Object.entries(after)) {
  const previous = before[id]!;
  const priorWorn = previous.restraint.worn;
  if (previous.origin !== 'new' || previous.designerApproved || !priorWorn.includes(lowFit)) {
    assert.deepEqual(next, previous, id);
    continue;
  }
  const neutral = priorWorn.replace(lowFit, ' resting on the collarbones with space at the throat');
  const loose = priorWorn.replace(lowFit, ' low on the collarbones with space at the throat').replace(/^a (plain )?/, (_, plain = '') => `a ${plain}loose `);
  const mode = next.restraint.worn === loose ? 'loose' : 'neutral';
  assert.equal(next.restraint.worn, mode === 'loose' ? loose : neutral);
  assert.deepEqual(next, { ...previous, restraint: { ...previous.restraint, worn: next.restraint.worn } }, id);
  counts[mode]++;
  const group = id.replace(/-\d+$/, '');
  assert(groups[group].looks.includes(id));
  const variants = countsByGroup[group] ??= { loose: 0, neutral: 0 };
  variants[mode]++;

  const oldRendered = render(previous, THRALL_GEAR);
  const newRendered = render(next, THRALL_GEAR);
  const directory = new URL(id + '/', output);
  mkdirSync(directory, { recursive: true });
  for (const role of ['splash', 'sheet'] as const) {
    const prior = oldRendered[role];
    const current = newRendered[role];
    assert(prior.includes(priorWorn), id);
    assert.equal(current, prior.replaceAll(priorWorn, next.restraint.worn), id);
    if (mode === 'neutral' && next.restraint.weight === 'light') {
      assert(!/\bloose collar\b/i.test(current), id);
    }
    wordDeltas[role]!.add(words(current) - words(prior));
    writeFileSync(new URL(role + '.txt', directory), current + '\n');
  }
}
assert(Math.abs(counts.loose - counts.neutral) <= 1);
assert(Object.values(countsByGroup).every(({ loose, neutral }) => Math.abs(loose - neutral) <= 1));
const report = {
  priorLowCollar: counts.loose + counts.neutral,
  counts,
  groups: Object.keys(countsByGroup).length,
  groupsWithBoth: Object.values(countsByGroup).filter(({ loose, neutral }) => loose && neutral).length,
  wordDeltas: Object.fromEntries(Object.entries(wordDeltas).map(([role, values]) => [role, [...values].sort((a, b) => a - b)])),
};
writeFileSync(new URL('./raw/check.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
