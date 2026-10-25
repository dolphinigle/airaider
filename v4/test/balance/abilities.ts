// Scores every base ability against the value budget (D-0221, proposed) and writes out/abilities.md: the cards more than 15% off.
// Run: npx tsx test/balance/abilities.ts
import { writeFileSync } from 'node:fs';
import { ABILITIES, SKILL_ABILITIES } from '../../src/engine/data/abilities';
import { abilityValue } from '../../src/engine/balance/value';
import { describe } from '../../src/cli/screen';

const rows: string[] = [], off: { r: number; line: string }[] = [];
let n = 0, within = 0, heavy = 0;
for (const [skill, ids] of Object.entries(SKILL_ABILITIES)) {
  rows.push(`\n## ${skill}\n`, '| card | budget | value | % | effects | lines |', '|---|---|---|---|---|---|');
  for (const id of ids) {
    const a = ABILITIES[id]!, x = abilityValue(a);
    n++; if (Math.abs(x.ratio - 1) <= 0.15) within++; if (x.effects > 2) heavy++;
    const lines = `${x.budgetLines.map(l => `${l.what} ${l.pts > 0 ? '+' : ''}${Math.round(l.pts)}`).join(', ')} → ${x.valueLines.map(l => `${l.what} ${Math.round(l.pts)}`).join(', ')}${x.flags.length ? ` ⚑ ${x.flags.join('; ')}` : ''}`;
    const line = `| ${a.name} | ${Math.round(x.budget)} | ${Math.round(x.value)} | ${Math.round(x.ratio * 100)}% | ${x.effects} | ${lines} |`;
    rows.push(line);
    if (Math.abs(x.ratio - 1) > 0.15) off.push({ r: x.ratio, line: `| ${skill} | ${a.name} | ${describe(a)} | ${Math.round(x.budget)} | ${Math.round(x.value)} | ${Math.round(x.ratio * 100)}% |` });
  }
}
off.sort((a, b) => b.r - a.r);
const head = [
  '# Ability value budget: every base card scored (D-0221, proposed)', '',
  `${n} cards · ${within} within ±15% of their budget · ${off.length} off · ${heavy} with more than 2 parts (a hit counts as one).`,
  'Value over budget: 100% is on budget. The support rider is priced out (D-0221 removes it).', '',
  '## Off by more than 15%, most over first', '', '| skill | card | now | budget | value | % |', '|---|---|---|---|---|---|', ...off.map(o => o.line),
];
writeFileSync(new URL('./out/abilities.md', import.meta.url), [...head, '', '# Every card', ...rows, ''].join('\n'));
console.log(head.slice(0, 3).join('\n'));
