import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { choices, prestigeBreakdown } from '../../v5/src/engine';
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
assert(logs.at(-1)!.includes('Buildings standing: 9 → 9'));
assert(logs.at(-1)!.includes('Held 9 · in use 0 · free 9'));
cli('do', 'back');
assert.equal(state().screen.name, 'board');
cli('do', 'skip');
choose({ t: 'build', building: 'Library' });
const fixture = state(), m = fixture.roster.mercs[0]!;
m.skills.Lore = { star: 3, level: 3, xp: 0 };
m.moraleLevel = 20;
writeFileSync(save, JSON.stringify(fixture));
choose({ t: 'open', screen: 'building', id: 'Library' });
choose({ t: 'assign', building: 'Library', job: 0, unit: m.id });
cli('do', 'back');
writeFileSync(new URL('base.json', raw), JSON.stringify(state()));
cli('show', 'prestige');
const p = prestigeBreakdown(state()), out = logs.at(-1)!;
assert(out.includes('Buildings standing: 9 → 12'));
assert(p.sources.find(x => x.name === 'Library')!.expected > 0);
assert(out.includes(`expected after this week ${p.expected}`));
cli('do', 'back');
cli('do', 'end');
assert.equal(state().base.prestige.held, p.expected);
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
writeFileSync(new URL('expected.json', raw), JSON.stringify(p, null, 2));
console.log('Actual CLI: Prestige menu before Library, source rows, Library forecast, Back navigation, expected total matches resolved week.');
