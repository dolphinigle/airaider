import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { newGame, stockSummary } from '../../v5/src/engine';
import { GOODS } from '../../v5/src/engine/data';
import { header } from '../../v5/src/cli/screen';

const raw = new URL('./raw/', import.meta.url);
mkdirSync(raw, { recursive: true });
const s = newGame({ seed: 179772 });
s.stock = { vegetables: 1.24, meat: 2.26, meal: 3.1, wood: 4, water: 5, sand: 6, 'iron ore': 7, planks: 8, woodenware: 9, flax: 0.14, flowers: 0.14, unknown: 0.5 };
const groups = stockSummary(s), by = Object.fromEntries(groups.map(g => [g.name, g]));
assert(Math.abs(by.Food!.total - 6.6) < 1e-10);
assert.equal(by['Work Yard']!.total, 15);
assert.equal(by.Mine!.total, 7);
assert.equal(by.Workshop!.total, 17);
assert.equal(by.Other!.total, 0.5);
assert(Math.abs(groups.reduce((n, g) => n + g.total, 0) - Object.values(s.stock).reduce((n, v) => n + v, 0)) < 1e-10);
assert.equal(groups.flatMap(g => g.goods).filter(g => g.name === 'meat').length, 1);
assert(!by.Food!.goods.some(g => g.name === 'woodenware'));
assert(header(s).includes('Farm 0.3')); // round the sum; 0.14 + 0.14 is 0.3, not 0.2
const empty = newGame({ seed: 1 }); empty.stock = {};
assert.deepEqual(stockSummary(empty).map(g => g.name), ['Food', 'Farm', 'Work Yard']);
writeFileSync(new URL('summary.json', raw), JSON.stringify(groups, null, 2));
writeFileSync(new URL('cli-header.txt', raw), header(s));
const save = new URL('cli-save.json', raw);
writeFileSync(save, JSON.stringify(s));
const cli = execFileSync('npm', ['run', '-s', 'cli', '--', 'show', '--save', fileURLToPath(save), '--ai', 'off'], {
  cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
});
assert(cli.includes(header(s)));
writeFileSync(new URL('cli.txt', raw), cli);
unlinkSync(save);
const gui = JSON.parse(readFileSync(new URL('../E-0062-v5-tier-two-recruiter-slot/raw/inn-t1.json', import.meta.url), 'utf8'));
gui.stock = Object.fromEntries(Object.keys(GOODS).map(g => [g, 1.25]));
writeFileSync(new URL('gui-full.json', raw), JSON.stringify(gui));
console.log(header(s));
console.log('Totals, no double counts, durable exclusions, rounding and zero groups verified.');
