// E-0039 round 4: collect real squads and boards from auto-player games, for calibrating the fight estimate against the sim.
// Run from v5/: npx tsx ../experiments/E-0039-v5-balance-in-code-bench-tuning-and-text-playtests/collect.ts <seeds> <weeks> <every> <out.jsonl>
// Each line: { seed, week, size, quests: [{ quest, squad: Merc[] }] }: the bot's squad for each board quest (offline, no AI).
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick, bestSquad, pickSquad } from '../../v5/src/cli/policy';

const [seeds = '4', weeks = '240', every = '3', out = 'snap.jsonl'] = process.argv.slice(2);
const lines: string[] = [];
for (let seed = 1; seed <= +seeds; seed++) {
  let s = newGame({ seed }), last = 0;
  while (s.history.length < +weeks) {
    if (s.phase === 'plan' && s.screen.name === 'board' && !s.quest.plan.quest && s.week !== last) {
      last = s.week;
      if (s.week % +every === 0) {
        const quests = s.quest.board.map(q => {
          const ids = bestSquad(s, q, false)?.squad ?? pickSquad(s, q.size);
          return { quest: q, squad: ids.map(id => s.roster.mercs.find(m => m.id === id)!) };
        });
        lines.push(JSON.stringify({ seed, week: s.week, quests }));
      }
    }
    const c = autoPick(s, choices(s));
    if (!c) break;
    s = step(s, c.cmd).state;
  }
  console.error(`seed ${seed} done (${lines.length} snapshots)`);
}
writeFileSync(out, lines.join('\n') + '\n');
