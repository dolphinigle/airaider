import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { checkLocations, stageNewLocations } from '../../v6/tools/merc-looks/location-variety.mjs';
import { checkGladiators } from '../../v6/tools/thrall-looks/gladiator-locations.mjs';
import { renderBeforeEventFinish as render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare.ts';

const path = 'v6/tools/thrall-looks/looks.json';
const current = JSON.parse(execFileSync('git', ['show', '4e2b9a492:' + path], { encoding: 'utf8', maxBuffer: 16 * 1024 ** 2 }));
const prior = JSON.parse(execFileSync('git', ['show', '0090f6187:' + path], { encoding: 'utf8', maxBuffer: 16 * 1024 ** 2 }));
const report = checkGladiators(current);
const changed = Object.keys(current).filter(id => JSON.stringify(current[id]) !== JSON.stringify(prior[id]));
assert.deepEqual(Object.keys(prior), Object.keys(current));
assert.equal(changed.length, 49);
const rendered = changed.map(id => {
  const look = current[id], was = prior[id];
  assert.ok(look.splashScene.location && look.concept.includes('gladiator'));
  assert.deepEqual(look.splash.split('; ').slice(1), was.splash.split('; ').slice(1));
  assert.deepEqual(look.poses, was.poses);
  const first = render(was, THRALL_GEAR), last = render(look, THRALL_GEAR);
  assert.equal(last.sheet, first.sheet, id);
  assert.ok(last.splash.includes(look.vignette) && last.splash.includes(look.splash), id);
  assert.match(last.splash, /square 1024 × 1024 pixel canvas/);
  return { id, location: look.splashScene.location, oldWords: first.splash.split(/\s+/).length,
    splash: last.splash, sheet: last.sheet };
});
if (process.argv.includes('--save')) writeFileSync(new URL('./raw/prompts.json', import.meta.url), JSON.stringify(rendered));
const range = (n: number[]) => [Math.min(...n), Math.max(...n)];
console.log({ ...report, before: range(rendered.map(r => r.oldWords)), after: range(rendered.map(r => r.splash.split(/\s+/).length)) });

const siblings = (skill: string) => Object.fromEntries(Array.from({ length: 5 }, (_, i) =>
  ['folk-man/' + skill + '-' + i, { race: 'folk', gender: 'man', skill, concept: skill === 'Melee' ? 'a gladiator' : 'worker' }]));
for (const skill of ['Melee', 'Smithing', 'Magic', 'Tailoring', 'Survival']) {
  const rows = siblings(skill);
  const stats = stageNewLocations(rows, {});
  assert.equal(Object.keys(stats.totals).length, 5);
  const again = siblings(skill);
  stageNewLocations(again, rows);
  assert.deepEqual(again, rows);
}
const fixed = { id: 'elf-man/melee-1', skill: 'Melee', vignette: 'a red arena', splashScene: { location: 'arena' } };
assert.throws(() => checkLocations([fixed, { ...fixed, id: 'elf-man/melee-2', vignette: 'a blue amphitheatre',
  splashScene: { location: 'colosseum' } }]), /Repeated location/);
assert.throws(() => checkLocations([{ ...fixed, splashScene: { location: 'jungle' } }]), /Arena disguised/);
assert.throws(() => checkLocations([{ ...fixed, splashScene: {} }]), /Missing location/);
const collapsed = structuredClone(current);
for (const id of changed) {
  collapsed[id].splashScene.location = 'colosseum';
  collapsed[id].vignette = 'A colosseum seen at ' + id;
}
assert.throws(() => checkGladiators(collapsed), /Repeated location|narrowed/);
