import { mkdirSync, writeFileSync } from 'node:fs';
import { P } from '../../v5/src/engine/params';
const root = new URL('./', import.meta.url);
mkdirSync(new URL('samples/', root), { recursive: true });
const rows = [];
for (const [difficulty, length] of Object.entries(P.quest.length)) {
  const nodes = length.fights + length.checks;
  const masks = Array.from({ length: 2 ** (nodes - 1) }, (_, mask) => {
    const earlier = Array.from({ length: nodes - 1 }, (_, i) => i).filter(i => mask & (1 << i));
    return [...earlier, nodes - 1];
  });
  const policies = [
    { name: 'every encounter', choices: masks.filter(m => m.length === nodes) },
    { name: '50% earlier plus final', choices: masks },
    { name: 'final only', choices: masks.filter(m => m.length === 1) },
    { name: 'half rounded up, final included', choices: masks.filter(m => m.length === Math.ceil(nodes / 2)) },
  ];
  for (const { name, choices } of policies) rows.push({
    difficulty, nodes, policy: name, possibleSelections: choices.length,
    meanSpeakingEncounters: choices.reduce((sum, c) => sum + c.length, 0) / choices.length,
    allSpeakPercent: 100 * choices.filter(c => c.length === nodes).length / choices.length,
    maxSentences: 3 * Math.max(...choices.map(c => c.length)),
  });
}
writeFileSync(new URL('samples/cadence.json', root), JSON.stringify(rows, null, 2) + '\n');
console.log(JSON.stringify(rows, null, 2));
