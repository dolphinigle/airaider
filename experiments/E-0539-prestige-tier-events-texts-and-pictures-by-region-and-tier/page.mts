// E-0539: the Prestige ladder page (docs/design/prestige-ladder.artifact.html), from the engine's own ladder and the tier events.
// From v5: npx tsx ../experiments/E-0539-*/page.mts KEYTABLE.txt   (KEYTABLE: node tools/balance-table.mjs key-table)
import { readFileSync, writeFileSync } from 'node:fs';
import { P } from '../../v5/src/engine/params';
import { rung, rungAt, rungManpower, manpowerAt, rungReward, boxRungs } from '../../v5/src/engine/base/ladder';
import EV from '../../v5/src/engine/data/tier-events.json';
const here = new URL('.', import.meta.url).pathname, T = P.prestige.standings, N = P.prestige.ladder.rungs.length;
const key: Record<number, { mp: number; stage: string; quest: string }> = {};
for (const l of readFileSync(process.argv[2]!, 'utf8').split('\n')) { const c = l.split('|').map(x => x.trim()); if (/^\d+$/.test(c[1] ?? '')) key[+c[1]!] = { stage: c[2]!, mp: +c[5]!, quest: c[14]! }; }
const short = (t: string): string => t.replace(/ \((?:Rare|Uncommon|Epic|Legendary|Mythic)\+*, [\d,]+ gold\)/g, '').replace(/^a (?=\d)/, '').replace(/ \(worth (\d+) gold\)/, ', worth $1 gold');
const boxes = boxRungs(), tiers = T.map(([n, name], i) => {
  const a = Math.max(0, n - 1), end = i === 0 ? 0 : T[i + 1] ? T[i + 1]![0] - 1 : N, at = i ? rungAt(a) : 0, next = T[i + 1] ? rungAt(T[i + 1]![0] - 1) : Infinity;
  const steps = Array.from({ length: end - a }, (_, j) => a + j).map(k => ({ at: rungAt(k), mp: rungManpower(k), limit: manpowerAt(k + 1), r: short(rungReward(rung(k))), big: rung(k).prize }));
  const bx = boxes.filter(b => b.at >= at && b.at < next).map(b => ({ at: b.at, mp: 0, limit: 0, r: short(b.text), big: false }));
  return { n: i + 1, name, at, start: i ? steps[0] : null, steps: [...steps.slice(1), ...bx].sort((x, y) => x.at - y.at), limit: i ? steps[0]!.limit : P.prestige.manpower.base, key: key[i + 1] };
});
const data = { tiers, locked: P.prestige.lockedTiers, ev: (EV as any[]).map(e => [e.region, e.tier, e.t, e.l]) };
writeFileSync(here + '../../docs/design/prestige-ladder.artifact.html', readFileSync(here + 'page.html', 'utf8').replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c')));
console.log(tiers.map(t => `${t.n} ◆${t.at} limit ${t.limit} table ${t.key?.mp.toFixed(1)} ${t.start?.mp ?? ''}`).join('\n'));
