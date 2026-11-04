import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { previewWeek, type GameState } from '../../v5/src/engine';
import { makeBuilding } from '../../v5/src/engine/base';
import { JOBS } from '../../v5/src/engine/data';

const raw = new URL('./raw/', import.meta.url), save = new URL('cli-save.json', raw);
mkdirSync(raw, { recursive: true });
const logs: string[] = [];
const cli = (...args: string[]) => {
  const out = execFileSync('npm', ['run', '-s', 'cli', '--', ...args, '--save', fileURLToPath(save), '--ai', 'off'], {
    cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
    env: { ...process.env, TSX_TSCONFIG_PATH: fileURLToPath(new URL('../../v5/tsconfig.json', import.meta.url)) },
  });
  logs.push(out); return out;
};
const state = (): GameState => JSON.parse(readFileSync(save, 'utf8'));
cli('new', '--seed', '179772');
cli('do', 'skip');
// A named offline fixture, so the preview exercises simultaneous wood gains and recipe usage.
const s = state();
s.stock = { wood: 10, vegetables: 10 };
['Work Yard', 'Workshop', 'Library'].forEach((name, i) => {
  const b = s.base.buildings[name] ??= makeBuilding(name, i + 3), m = s.roster.mercs[i]!;
  const skill = JOBS[name]![0]!.skill;
  m.skills[skill as keyof typeof m.skills] = { star: 3, level: 3, xp: 0 };
  m.moraleLevel = 20;
  m.attrs = { STR: 10, DEX: 10, CON: 10, INT: 10, CHA: 10 };
  m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender');
  b.jobs[0]!.workers = [m.id];
});
writeFileSync(save, JSON.stringify(s));
writeFileSync(new URL('base.json', raw), JSON.stringify(s));
const e = previewWeek(s), shown = cli('show');
assert(shown.includes('Expected this week'));
assert(shown.includes('wood: gain +'));
assert(shown.includes('Prestige held 9 →'));
assert(e.goods.find(g => g.good === 'wood')!.used > 0);
const r1 = (n: number) => String(Math.round(n * 10) / 10);
for (const g of e.goods) assert(shown.includes(`after ${r1(g.after)}`));
assert.equal(JSON.stringify(state()), JSON.stringify(s));
cli('do', 'end');
const actual = state();
assert.equal(actual.gold, e.gold.after);
assert.equal(actual.base.prestige.held, e.prestige.held);
for (const g of e.goods) assert(Math.abs(actual.stock[g.good]! - g.after) < 1e-9);
writeFileSync(new URL('expected.json', raw), JSON.stringify(e, null, 2));
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
console.log(JSON.stringify(e, null, 2));
console.log('Actual CLI preview matches End week; wood gains and recipe use both shown; preview leaves save unchanged.');
