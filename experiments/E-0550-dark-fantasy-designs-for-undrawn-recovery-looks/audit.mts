// Render both prompts for every revised design and check the exact scope against the pre-edit tree.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { renderBeforeEventFinish as render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare.ts';

const dir = 'v6/tools/thrall-looks/';
const read = (file: string) => JSON.parse(readFileSync(dir + file, 'utf8'));
const before = (file: string, ref = '63a0f527d') => JSON.parse(execFileSync('git', ['show', ref + ':' + dir + file],
  { encoding: 'utf8', maxBuffer: 16 * 1024 ** 2 }));
// E-0552 checks current varied locales separately. Reproduce the original E-0550 cohort here.
const old = before('looks.json'), table = before('looks.json', '6d82743cf');
const ids = readFileSync(new URL('./targets.txt', import.meta.url), 'utf8').trim().split('\n').map(id => id.replace(/^thrall\//, ''));
const arena = read('dark-arena.json'), work = read('dark-work.json');
const changes = { ...arena, ...work };
assert.equal(ids.length, 210);
assert.deepEqual([...Object.keys(arena), ...Object.keys(work)].sort(), ids);
assert.deepEqual(Object.keys(old).filter(id => JSON.stringify(old[id]) !== JSON.stringify(table[id])).sort(), ids);
assert.deepEqual(before('mapping.json'), read('mapping.json'));
const words = (text: string) => text.trim().split(/\s+/).length;
const canonical = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const perSkill = new Map<string, number>();
const rows = ids.map(id => {
  const was = old[id], look = table[id], { motif, vignette } = changes[id];
  assert.equal(was.origin, 'new');
  assert.deepEqual(look, { ...was, spec: { ...was.spec, clothes: was.spec.clothes + ', ' + motif }, vignette }, id);
  const first = render(was, THRALL_GEAR), final = render(look, THRALL_GEAR);
  assert.ok(final.splash.includes(motif) && final.sheet.includes(motif), id);
  assert.ok(final.splash.includes(vignette.replace(/[.;]+$/, '')) && !final.sheet.includes(vignette), id);
  assert.ok(final.splash.includes('square 1024 × 1024 pixel canvas (1:1)') && final.splash.includes('768 × 1024 pixels (3:4)'), id);
  const stableLines = (text: string) => text.split('\n').filter(line => !/^(Outfit|Setting):/.test(line));
  assert.deepEqual(stableLines(final.splash), stableLines(first.splash), id);
  assert.deepEqual(stableLines(final.sheet), stableLines(first.sheet), id);
  perSkill.set(look.skill, (perSkill.get(look.skill) || 0) + 1);
  return { id, motif, vignette, splash: final.splash, sheet: final.sheet,
    counts: [words(first.splash), words(final.splash), words(first.sheet), words(final.sheet)] };
});
for (const field of ['motif', 'vignette'] as const) {
  assert.equal(new Set(rows.map(row => canonical(row[field]))).size, rows.length, field);
}
assert.equal(perSkill.size, 21);
const ranges = rows[0].counts.map((_, i) => {
  const values = rows.map(r => r.counts[i]).sort((a,b) => a-b);
  return [values[0], values[Math.floor(values.length / 2)], values.at(-1)];
});
if (process.argv.includes('--save')) writeFileSync(new URL('./raw/prompts.json', import.meta.url), JSON.stringify(rows, null, 2));
console.log({ designs: rows.length, skills: perSkill.size, minMedianMax: ranges });
