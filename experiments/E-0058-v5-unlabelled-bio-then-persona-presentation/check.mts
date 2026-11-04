// Small offline render/CLI check; the profile text is a recorded E-0057 reply, not a new model call.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from '../../v5/node_modules/react/index.js';
import { renderToStaticMarkup } from '../../v5/node_modules/react-dom/server.node.js';
import { aiRequests, newGame, step } from '../../v5/src/engine/index';
import { Profile } from '../../v5/src/web/ui';

const raw = new URL('./raw/', import.meta.url); mkdirSync(raw, { recursive: true });
const results = JSON.parse(readFileSync(new URL('../E-0057-v5-persona-prompt-distinctive-character-hooks-beyond-traits/samples/results.json', import.meta.url), 'utf8'));
const out = results.find((r: { name: string; variant: string }) => r.name === 'starter' && r.variant === 'B').out;
const state = newGame({ seed: 135496 }), req = aiRequests(state).find(r => r.kind === 'recruit')!;
const applied = step(state, { t: 'aiText', id: req.id, out }).state, merc = applied.roster.mercs[0]!;
const html = renderToStaticMarkup(createElement(Profile, { m: merc }));
assert(html.indexOf(merc.backstory) < html.indexOf(merc.persona!));
assert(!html.includes('<b>') && !/Persona:|Bio:/.test(html));
assert.equal((html.match(/<p /g) ?? []).length, 2);
const old = { ...merc }; delete old.persona;
assert.equal((renderToStaticMarkup(createElement(Profile, { m: old })).match(/<p /g) ?? []).length, 1);
writeFileSync(new URL('profile.html', raw), html);
const save = new URL('cli.json', raw); writeFileSync(save, JSON.stringify(applied));
const cli = execFileSync('npm', ['run', '-s', 'cli', '--', 'do', 'm1', '--save', fileURLToPath(save), '--ai', 'off'], {
  cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
  env: { ...process.env, TSX_TSCONFIG_PATH: fileURLToPath(new URL('../../v5/tsconfig.json', import.meta.url)) },
});
assert(cli.indexOf(merc.backstory) >= 0 && cli.indexOf(merc.backstory) < cli.indexOf(merc.persona!));
assert(!/Persona:|Bio:/.test(cli));
writeFileSync(new URL('cli.txt', raw), cli);
console.log('GUI render and real CLI: unlabelled Bio then Persona. Old-save Bio-only rendering passes. No AI calls.');
