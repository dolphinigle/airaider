#!/usr/bin/env node
// The balance tables (docs/design/balance-numbers.md), derived from the tunables in tools/balance/tunables.mjs and the game's real
// content (docs/design/balance.md section 0 and section 3 step 3). The derivation is tools/balance/derive.mjs.
//   node tools/balance-table.mjs               every table, then the indicators
//   node tools/balance-table.mjs key-table     one block (key-table quests prices office morale goods items time prestige effectiveness toggles opening misc indicators)
//   node tools/balance-table.mjs --check       the indicators only; exit 1 if any is left
//   node tools/balance-table.mjs --doc         rewrite the <!-- balance:NAME:start/end --> blocks of balance-numbers.md
//   node tools/balance-table.mjs --fresh       re-read the engine's content (it is cached by the sources' change times)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadContent, ROOT } from './balance/content.mjs';
import { derive } from './balance/derive.mjs';
import { BLOCKS, render } from './balance/tables.mjs';

const args = process.argv.slice(2), flag = f => args.includes(f);
const D = derive(loadContent({ fresh: flag('--fresh') }));
const names = args.filter(a => !a.startsWith('--'));

if (flag('--check')) {
  console.log(render(D, 'indicators'));
  process.exit(D.indicators.length ? 1 : 0);
} else if (flag('--doc')) {
  const file = join(ROOT, 'docs/design/balance-numbers.md');
  let text = readFileSync(file, 'utf8'), n = 0;
  for (const name of Object.keys(BLOCKS)) {
    const re = new RegExp(`(<!-- balance:${name}:start -->\\n)[\\s\\S]*?(\\n<!-- balance:${name}:end -->)`);
    if (re.test(text)) { text = text.replace(re, (_, a, b) => `${a}${render(D, name)}${b}`); n++; } else console.error(`balance-numbers.md has no block ${name}`);
  }
  writeFileSync(file, text);
  console.log(`balance-numbers.md: ${n} blocks rewritten; ${D.indicators.length} indicators left`);
} else {
  for (const name of names.length ? names : Object.keys(BLOCKS)) console.log(`\n## ${name}\n\n${render(D, name)}`);
}
