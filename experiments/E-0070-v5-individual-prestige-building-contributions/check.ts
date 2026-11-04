import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { choices, prestigeBreakdown } from '../../v5/src/engine';
import { newRelic } from '../../v5/src/engine/roster';
import type { Command, GameState } from '../../v5/src/engine';

const raw = new URL('./raw/', import.meta.url), save = new URL('cli-save.json', raw);
mkdirSync(raw, { recursive: true });
const logs: string[] = [];
const cli = (...args: string[]) => {
  const out = execFileSync('npm', ['run', '-s', 'cli', '--', ...args, '--save', fileURLToPath(save), '--ai', 'off'], {
    cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
    env: { ...process.env, TSX_TSCONFIG_PATH: fileURLToPath(new URL('../../v5/tsconfig.json', import.meta.url)) },
  });
  assert(!out.includes('! ERROR') && !out.includes('! No choice'), out);
  logs.push(out); return out;
};
const state = (): GameState => JSON.parse(readFileSync(save, 'utf8'));
const choose = (wanted: Partial<Command>) => {
  const c = choices(state()).find(c => Object.entries(wanted).every(([k, v]) => (c.cmd as unknown as Record<string, unknown>)[k] === v));
  assert(c, `Missing choice ${JSON.stringify(wanted)}`);
  return cli('do', c.id);
};
cli('new', '--seed', '179772');
cli('show', 'prestige');
for (const name of ['Dormitory', 'Work Yard', 'War Room']) assert(logs.at(-1)!.includes(`${name}: 3 → 3`));
cli('do', 'back');
cli('do', 'skip');
choose({ t: 'build', building: 'Library' });
const fixture = state(), m = fixture.roster.mercs[0]!;
m.skills.Lore = { star: 3, level: 3, xp: 0 };
m.moraleLevel = 20;
writeFileSync(save, JSON.stringify(fixture));
choose({ t: 'open', screen: 'building', id: 'Library' });
choose({ t: 'assign', building: 'Library', job: 0, unit: m.id });
choose({ t: 'buy', building: 'Library', node: 'eff' });
cli('do', 'back');
// Explicit relic fixture exercises item names/locations without buying the full tier-two chain.
const placed = state();
placed.base.relicSlots = true;
placed.base.prestige.entries.push({ id: 'fixture-relic-slots', kind: 'upgrade', building: '', node: 'Relic slots', label: 'Relic slots', cost: 2, disabled: false, eff: 1, week: 1 });
const relic = newRelic(placed, 3, 1, 'test relic'); relic.name = 'Test seal'; relic.slot = { kind: 'building', building: 'Library' };
placed.roster.relics.push(relic);
writeFileSync(save, JSON.stringify(placed));
writeFileSync(new URL('base.json', raw), JSON.stringify(placed));
cli('show', 'prestige');
const p = prestigeBreakdown(state()), out = logs.at(-1)!;
assert(out.includes('Library: 0 → 3'));
assert(out.includes('Library: Effectiveness: 0 → 1'));
assert(out.includes('Scribe work:'));
assert(out.includes('Test seal · Library: 0 → 3'));
assert(out.includes('Building tier and effectiveness:'));
assert(out.includes('Unique bonus:'));
cli('do', 'back');
cli('do', 'end');
assert.equal(state().base.prestige.held, p.expected);
cli('do', 'next');
cli('show', 'prestige');
assert(logs.at(-1)!.includes('Library: 3 → 3'));
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
writeFileSync(new URL('expected.json', raw), JSON.stringify(p, null, 2));
console.log('Actual CLI: named buildings/upgrades and Library work/tier/bonus; new Library excluded from current standing snapshot; forecast matches resolution and next recount records it.');
