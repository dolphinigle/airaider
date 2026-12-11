// Materialize the complete prospective thrall prompts and verify the first pilot arm.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare';
import { primaryKit, spriteKitText } from '../../v6/tools/merc-looks/prompts';
import { noBulge } from '../../v5/src/unitart/prompts';

const tag = process.argv[2];
assert(/^thrall-gear-v[1-9]\d*$/.test(tag ?? ''), 'Pass a fresh thrall-gear-vN tag');
const output = fileURLToPath(new URL(`./raw/${tag}/`, import.meta.url));
assert(!existsSync(output), 'Use a fresh version directory');
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const words = (prompt: string) => prompt.trim().split(/\s+/u).length;
const roles = ['splash', 'sheet'] as const;
const legacy = JSON.parse(readFileSync(new URL('./raw/layout-v1/index.json', import.meta.url), 'utf8')) as {
  kind: string; id: string; splash: { sha256: string }; sheet: { sha256: string };
}[];
const catalog = JSON.parse(readFileSync(new URL('../../v6/tools/thrall-looks/looks.json', import.meta.url), 'utf8')) as
  Record<string, Parameters<typeof render>[0]>;
const results = [];
const poseLines = (sheet: string) => sheet.split('\n').filter(line => /^\d+ /.test(line));

for (const entry of legacy.filter(row => row.kind === 'thrall')) {
  const { id } = entry;
  const look = catalog[id]!;
  const before = render(look, true);
  const after = render(look, THRALL_GEAR);
  const { _offlineThrallPrompt, ...sameSpec } = after.spec;
  assert.equal(_offlineThrallPrompt, THRALL_GEAR);
  assert.deepEqual(sameSpec, before.spec, id);
  const source = after.sheet.split('\n');
  assert(source[0]?.includes('Draw the written outfit, restraints and carried kit. Use the materials and props named in each pose.'));
  assert(!source[0]?.includes('outfit, colors and gear'));
  assert(source.some(line => line.startsWith('Every cell wears the written outfit and restraints.')));
  assert(!after.sheet.includes('the splash outfit') && !after.sheet.includes('exactly as in the splash'));
  assert(source.some(line => line.endsWith('Keep the same worn edges, with new tears only in Hurt.')));
  assert.equal(poseLines(after.sheet).length, 14);
  const resolveImplement = (line: string) => line.replace(/\bthe small implement\b/g, () => `the ${spriteKitText(primaryKit(look.spec.gear))}`);
  assert(!source.some(line => /\bthe small implement\b/.test(line)));
  if (look.restraint.weight === 'heavy') assert.deepEqual(poseLines(after.sheet), poseLines(before.sheet).map(resolveImplement));
  assert.deepEqual(source.slice(-3), before.sheet.split('\n').slice(-3));
  const directory = resolve(output, id);
  mkdirSync(directory, { recursive: true });
  const stats = Object.fromEntries(roles.map(role => {
    assert.equal(sha(before[role] + '\n'), entry[role].sha256, `${id} inset ${role} drifted`);
    const prompt = after[role];
    const lines = prompt.split('\n');
    const subject = lines.findIndex(line => line.startsWith('Subject:'));
    const clothes = lines.findIndex(line => line.startsWith('Outfit:'));
    assert(clothes > 0 && clothes < subject);
    const authoredClothes = look.spec.clothes.trim().replace(/[.;]+$/, '');
    assert(lines[clothes]?.includes(role === 'sheet' ? noBulge(authoredClothes) : authoredClothes));
    assert(lines[clothes + 1]?.startsWith('Restraints:') && lines[clothes + 2]?.startsWith(role === 'sheet' ? 'Carried kit:' : 'Kit:'));
    assert(lines[clothes + 1]?.includes(look.restraint.worn.trim() || 'unbound'));
    for (const [arm, text] of [['inset', before[role]], ['gear', prompt]]) {
      writeFileSync(resolve(directory, `${arm}-${role}.txt`), text + '\n');
    }
    return [role, { insetWords: words(before[role]), gearWords: words(prompt), sha256: sha(prompt + '\n') }];
  }));
  results.push({ kind: 'thrall', id, weight: look.restraint.weight, specSha256: sha(json(after.spec)), ...stats });
}
assert.equal(results.length, Object.values(catalog).filter(look => look.origin === 'new').length);
writeFileSync(resolve(output, 'index.json'), json(results));
const range = (values: number[]) => [Math.min(...values), Math.max(...values)];
for (const weight of ['none', 'light', 'middle', 'heavy']) {
  const rows = results.filter(row => row.weight === weight);
  console.log(JSON.stringify({ weight, rendered: rows.length, words: Object.fromEntries(roles.map(role => [role, {
    inset: range(rows.map(row => row[role]!.insetWords)), gear: range(rows.map(row => row[role]!.gearWords)),
  }])) }));
}
