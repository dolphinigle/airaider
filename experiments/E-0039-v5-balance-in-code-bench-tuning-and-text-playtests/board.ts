// E-0039 r7: the board against the squad that takes it (`npx tsx board.ts <fromSeed> <seeds> [weeks,...] [path=value,...]` from
// v5/): at each checkpoint week of an auto-played game, the squad size, the board squad's fighting levels, the quest level and
// the estimate (the board's odds) for medium and hard with that squad; medians of the odds by squad size.
import { choices, newGame, step } from '../../v5/src/engine';
import { autoPick } from '../../v5/src/cli/policy';
import { applySets } from '../../v5/src/cli/bench';
import { estimateQuest } from '../../v5/src/engine/fight';
import { skillLevel } from '../../v5/src/engine/roster';
import { boardSquad } from '../../v5/src/engine/quest/board';
const [from = 1, n = 4] = process.argv.slice(2, 4).map(Number);
const weeks = (process.argv[4] ?? '20,25,30,35,40,50,60,80,100,120').split(',').map(Number);
applySets(process.argv[5]);
const by: Record<string, number[]> = {};
for (let seed = from; seed < from + n; seed++) {
  let s = newGame({ seed });
  for (const w of weeks) {
    for (let i = 0; i < 40000 && s.week < w; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    const [, med, hard] = s.quest.board;
    if (!med || !hard) continue;
    const sq = boardSquad(s, hard.size), fl = sq.map(m => (m.battle.length ? Math.max(...m.battle.map(b => skillLevel(m, b.skill))) : m.level).toFixed(1));
    const em = estimateQuest(s, med, sq.map(m => m.id)).win, eh = estimateQuest(s, hard, sq.map(m => m.id)).win;
    (by[`size ${hard.size} medium`] ??= []).push(em); (by[`size ${hard.size} hard`] ??= []).push(eh);
    console.log(`seed ${seed} wk ${w}: size ${hard.size} fight Lv ${fl.join('/')} → quest Lv ${med.level} · medium ${Math.round(em * 100)}% hard ${Math.round(eh * 100)}% [${hard.mods.join(', ')}]`);
  }
}
const med = (xs: number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
for (const [k, v] of Object.entries(by)) console.log(`${k}: median ${Math.round(med(v) * 100)}% (n ${v.length})`);
