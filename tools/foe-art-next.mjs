// Print the next missing images, grouped so a boss sheet waits for its splash.
// The Codex image tool consumes the prompt and refs verbatim.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, TEMPLATE, STYLE, jobs } from './foe-art-prompts.mjs';

const run = path.join(ROOT, '.enemy-art-run');
const raw = path.join(run, 'raw');
if (fs.existsSync(path.join(run, 'hold-for-handoff'))) {
  console.log('[]');
  process.exit(0);
}
const limit = Number(process.argv[2] ?? 5);
if (!Number.isSafeInteger(limit) || limit < 1) throw new Error('provide a positive job limit');
const order = { boss: 0, normal: 1, elite: 2 };
const rank = process.argv[3];
if (rank && !Object.hasOwn(order, rank)) throw new Error('rank must be boss, normal, or elite');
const savedSplash = j => fs.existsSync(path.join(raw, j.id + '-splash.png'));
const byRank = jobs.filter(j => j.kind === 'sheet' && (!rank || j.row.rank === rank)).sort((a, b) =>
  order[a.row.rank] - order[b.row.rank] || Number(savedSplash(b)) - Number(savedSplash(a)));
const splashes = new Map(jobs.filter(j => j.kind === 'splash').map(j => [j.id, j]));
const queue = [];
for (const j of byRank) {
  if (queue.length === limit) break;
  const { id } = j;
  const file = kind => path.join(raw, id + '-' + kind + '.png');
  if (fs.existsSync(file('sheet')) && (!splashes.has(id) || fs.existsSync(file('splash')))) continue;
  const work = [];
  if (splashes.has(id) && !fs.existsSync(file('splash'))) {
    work.push({ kind: 'splash', prompt: splashes.get(id).prompt, out: file('splash') });
  }
  if (!fs.existsSync(file('sheet'))) {
    const refs = splashes.has(id) ? [TEMPLATE, file('splash'), STYLE] : [TEMPLATE, STYLE];
    work.push({ kind: 'sheet', prompt: j.prompt, refs, out: file('sheet') });
  }
  queue.push({ id, work });
}
console.log(JSON.stringify(queue));
