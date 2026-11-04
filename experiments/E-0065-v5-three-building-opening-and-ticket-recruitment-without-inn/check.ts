import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { artKey, choices } from '../../v5/src/engine';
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
assert(cli('new', '--seed', '179772').includes('Build the Library next.'));
assert.deepEqual(Object.keys(state().base.buildings).sort(), ['Dormitory', 'War Room', 'Work Yard']);
const founder = state().roster.mercs[0]!;
assert.equal(founder.star, 4);
assert(founder.traits.some(t => t.name === 'Strong'));
assert.equal(artKey(founder), 'wolfkin-man/two-handed');
writeFileSync(new URL('opening.json', raw), JSON.stringify(state()));
cli('do', 'skip');
assert(choose({ t: 'build', building: 'Library' }).includes('Built Library'));
assert(!logs.at(-1)!.includes('Build the Library next.'));
assert(!state().base.buildings.Inn);
// Supply a quest ticket explicitly: its reveal and hire still go through real CLI choices.
const fixture = state();
fixture.roster.tickets.push({ id: 't999', kind: 'recruit', star: 1, level: 1, text: 'Stranger', from: 'quest', week: 1 });
writeFileSync(save, JSON.stringify(fixture));
choose({ t: 'open', screen: 'unknowns' });
choose({ t: 'reveal', ticket: 't999' });
writeFileSync(new URL('no-inn-reveal.json', raw), JSON.stringify(state()));
const count = state().roster.mercs.length;
choose({ t: 'hire' });
assert.equal(state().roster.mercs.length, count + 1);
assert(!state().base.buildings.Inn);
cli('do', 'back');
const funded = state(); funded.gold = 10_000; funded.stock.wood = 1_000;
writeFileSync(save, JSON.stringify(funded));
choose({ t: 'build', building: 'Inn' });
assert.equal(state().base.buildings.Inn!.tier, 1);
assert.equal(state().base.buildings.Inn!.jobs[0]!.slots, 1);
choose({ t: 'open', screen: 'building', id: 'Inn' });
choose({ t: 'assign', building: 'Inn', job: 0 });
writeFileSync(new URL('inn-staffed.json', raw), JSON.stringify(state()));
cli('do', 'back');
cli('do', 'end');
cli('do', 'next');
assert.equal(state().roster.tickets.filter(t => t.from === 'inn').length, 1);
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
console.log('Actual CLI: three rooms; Library guidance/build; reveal/hire without Inn; build/staff T1 Inn → Stranger. Founder 179772 unchanged.');
