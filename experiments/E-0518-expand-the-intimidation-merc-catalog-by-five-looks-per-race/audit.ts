import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { prepareLook } from '../../v6/tools/merc-looks/prepare';
import { INSET_LAYOUT } from '../../v6/tools/merc-looks/prompts';

type Look = {
  name: string; race: string; gender: string; skill: string; legacyKey: string | null;
  designerApproved?: boolean; workExpansion?: boolean; archetypes: string[]; archetypeCount: number;
  action: string; vignette: string; appearance: string; clothes: string; kit: string;
  splashScene: { kind: 'quiet' | 'work' | 'combat' };
  palette: { name: string; hex: string }[];
};
type Mapping = Record<string, Record<string, Record<string, string>>>;
type Overlay = Record<string, Record<string, { id: string; previous: string }>>;
const catalogDir = 'v6/tools/merc-looks';
const read = <T>(file: string) => JSON.parse(readFileSync(file, 'utf8')) as T;
const baseline = 'c8c661942';
const old = (file: string) => execFileSync('git', ['show', `${baseline}:${catalogDir}/${file}`], { encoding: 'utf8', maxBuffer: 12_000_000 });
const original = JSON.parse(old('looks.json')) as Record<string, Look>;
const catalog = read<Record<string, Look>>(join(catalogDir, 'looks.json'));
const mapping = read<Mapping>(join(catalogDir, 'mapping.json'));
const overlay = read<Overlay>(join(catalogDir, 'intimidation-mapping.json'));

assert.equal(readFileSync(join(catalogDir, 'mapping.json'), 'utf8'), old('mapping.json'));
for (const [id, look] of Object.entries(original)) assert.deepEqual(catalog[id], look, id);
const additions = Object.entries(catalog).filter(([, look]) => look.workExpansion);
assert.equal(additions.length, 45);
for (const field of ['name', 'action', 'vignette', 'appearance', 'clothes', 'kit'] as const) {
  const before = new Set(Object.values(original).map(look => look[field]));
  for (const [id, look] of additions) {
    assert(look[field] && !before.has(look[field]), `${id}: repeated ${field}`);
    before.add(look[field]);
  }
}

const covered = new Map<string, string[]>();
const counts: Record<string, { man: number; woman: number }> = {};
const phases = { quiet: 0, work: 0, combat: 0 };
let assignmentCount = 0;
for (const [bucket, skills] of Object.entries(mapping)) {
  const before = skills.intimidation;
  const after = { ...before };
  for (const [archetype, { id, previous }] of Object.entries(overlay[bucket])) {
    assert.equal(before[archetype], previous, `${bucket}/${archetype}`);
    assert(!catalog[previous].designerApproved && catalog[id]?.workExpansion && id.startsWith(bucket + '/'));
    after[archetype] = id;
    const aliases = covered.get(id) ?? [];
    aliases.push(archetype);
    covered.set(id, aliases);
    assignmentCount++;
  }
  const resolved = new Set(Object.values(after));
  for (const id of new Set(Object.values(before))) assert(resolved.has(id), `Unreachable original look ${id}`);
}
assert.equal(covered.size, additions.length);
const wordCounts: Record<'splash' | 'sheet', number[]> = { splash: [], sheet: [] };
const rawDir = join(__dirname, 'raw');
mkdirSync(rawDir, { recursive: true });
const outDir = process.argv[2] ?? mkdtempSync(join(rawDir, 'prepared-'));
for (const [id, look] of additions) {
  assert(!Object.hasOwn(original, id) && look.legacyKey === null && look.skill === 'Intimidation');
  assert.deepEqual(new Set(look.archetypes), new Set(covered.get(id)));
  assert.equal(look.archetypes.length, look.archetypeCount);
  const distribution = counts[look.race] ??= { man: 0, woman: 0 };
  assert(look.gender === 'man' || look.gender === 'woman');
  distribution[look.gender]++;
  phases[look.splashScene.kind]++;

  const directory = join(outDir, id);
  prepareLook(id, directory, false, true);
  const spec = read<{
    poses: { splash: string; work: { a: string; b: string } }; vignette: string;
    _offlineArtLayout: string; furry: boolean | 'scales'; body: string; face: string; colors: [string, string][];
  }>(join(directory, 'spec.json'));
  assert.equal(spec._offlineArtLayout, INSET_LAYOUT);
  assert.equal(spec.poses.splash, look.action);
  assert.equal(spec.vignette, look.vignette);
  assert.notEqual(spec.poses.work.a, spec.poses.work.b);
  assert.equal(look.palette.length, 3);
  for (const { hex } of look.palette) assert.match(hex, /^#(?!807568)[a-f0-9]{6}$/i);
  assert.deepEqual(spec.colors, look.palette.map(({ name, hex }) => [name, hex]));
  const kin = ['wolfkin', 'catkin', 'dragonkin'].includes(look.race);
  if (kin) {
    assert.match(spec.body, /tail/);
    if (look.gender === 'woman') assert.match(spec.body, /Human skin and a visible/);
    else assert.equal(spec.furry, look.race === 'dragonkin' ? 'scales' : true);
  }
  if (look.race === 'orc') assert.match(spec.body, /Green skin and small orc tusks/);
  if (look.race === 'elf') assert.match(spec.body, /Long pointed ears/);

  const splash = readFileSync(join(directory, 'splash-prompt.txt'), 'utf8').trim();
  const sheet = readFileSync(join(directory, 'sheet-prompt.txt'), 'utf8').trim();
  assert(splash.includes(look.vignette) && splash.includes(look.action));
  assert(!sheet.includes(look.vignette) && !sheet.includes(look.action));
  assert.equal(splash.includes('Keep the setting compact behind the figure'), look.vignette.startsWith('a small '));
  if (kin) {
    const tail = { wolfkin: 'wolf', catkin: 'cat', dragonkin: 'dragon' }[look.race];
    const pronoun = look.gender === 'woman' ? 'Her' : 'His';
    assert(sheet.includes(`${pronoun} visible ${tail} tail shows clearly in every cell`), `${id}: Tail clause absorbed the body description`);
  }
  assert.match(sheet.split('\n').at(-1)!, /^Background:.*#FF00FF/i);
  assert.match(sheet, /^Ink and paint:/m);
  assert.match(sheet, /^Effects:/m);
  wordCounts.splash.push(splash.split(/\s+/u).length);
  wordCounts.sheet.push(sheet.split(/\s+/u).length);
}
assert.equal(Object.keys(counts).length, 9);
for (const [index, [race, { man, woman }]] of Object.entries(counts).entries()) {
  assert.equal(man, index % 2 === 0 ? 3 : 2, race);
  assert.equal(woman, 5 - man, race);
}
const broad = additions.filter(([, look]) => !look.vignette.startsWith('a small') && !look.vignette.startsWith('a compact')).length;
assert(broad > 23 && phases.work >= 10 && phases.combat >= 10 && phases.quiet >= 10);
console.log(JSON.stringify({
  originalIntimidationLooks: Object.values(original).filter(look => look.skill === 'Intimidation').length,
  additions: additions.length, counts, assignmentCount, phases, broad, compact: additions.length - broad,
  promptWords: Object.fromEntries(Object.entries(wordCounts).map(([role, lengths]) => [role, [Math.min(...lengths), Math.max(...lengths)]])),
}, null, 2));
