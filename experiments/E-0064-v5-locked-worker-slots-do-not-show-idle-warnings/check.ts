import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import React from '../../v5/node_modules/react/index.js';
import { renderToStaticMarkup } from '../../v5/node_modules/react-dom/server.node.js';
import { choices, clone, newGame, step } from '../../v5/src/engine';
import { applyBaseCommand } from '../../v5/src/engine/base';
import type { BaseCommand, GameEvent } from '../../v5/src/engine';
const require = createRequire(import.meta.url);
require.extensions['.css'] = () => {}; // Node SSR harness: layout CSS is irrelevant to this text-only check.
const { BaseGrid } = require('../../v5/src/web/screens/Base');

const raw = new URL('./raw/', import.meta.url), game = fileURLToPath(new URL('../../v5/', import.meta.url));
mkdirSync(raw, { recursive: true });
const s = step(newGame({ seed: 179772 }), { t: 'skipQuest' }).state;
s.gold = 10_000; s.stock.wood = 1_000;
const apply = (cmd: BaseCommand) => {
  const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev);
  assert(!ev.some(e => e.t === 'error'), JSON.stringify(ev));
};
const states = [{ label: 't1-locked', state: clone(s), idle: false, locked: true }];
apply({ t: 'build', building: 'Library' });
apply({ t: 'buy', building: 'Inn', node: 't2' });
states.push({ label: 't2-locked', state: clone(s), idle: false, locked: true });
apply({ t: 'buy', building: 'Inn', node: 'slot0' });
states.push({ label: 't2-empty', state: clone(s), idle: true, locked: false });
const worker = s.roster.mercs.find(m => m.skills.Leadership)!;
apply({ t: 'assign', building: 'Inn', job: 0, unit: worker.id });
states.push({ label: 't2-staffed', state: clone(s), idle: false, locked: false });
for (const { label, state, idle, locked } of states) {
  const html = renderToStaticMarkup(React.createElement(BaseGrid, {
    s: state, cs: choices(state), send: () => {}, act: () => {},
    prefs: { seed: state.seed, speed: 1 }, setPrefs: () => {}, aiOn: false,
  }));
  const tiles = html.match(/<button[^>]*class="tile[^\"]*"[\s\S]*?<\/button>/g)!;
  const inn = tiles.find(t => t.includes('<b>Inn</b>'))!;
  assert.equal(inn.includes('idle:'), idle, `${label} GUI idle`);
  assert.equal(inn.includes('slot locked'), locked, `${label} GUI locked`);
  assert(tiles.find(t => t.includes('<b>Farm</b>'))!.includes('idle: no worker'));
  const save = new URL(`${label}.json`, raw);
  writeFileSync(save, JSON.stringify(state));
  const cli = execFileSync('npm', ['run', '-s', 'cli', '--', 'show', '--save', fileURLToPath(save), '--ai', 'off'], {
    cwd: game, encoding: 'utf8', env: { ...process.env, TSX_TSCONFIG_PATH: `${game}tsconfig.json` },
  });
  const line = cli.split('\n').find(l => /^b\d+ Inn T/.test(l))!;
  assert(line);
  assert.equal(line.includes('IDLE'), idle, `${label} CLI idle`);
  writeFileSync(new URL(`${label}.html`, raw), html);
  writeFileSync(new URL(`${label}.txt`, raw), cli);
  unlinkSync(save);
  console.log(`${label}: GUI/CLI pass · ${line}`);
}
