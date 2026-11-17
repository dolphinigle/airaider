// E-0371: a saved state's board as the auto-player reads it: each card's best squad, its empty odds, the pack and its odds, what the stock lacks
import { readFileSync } from 'node:fs';
import { BATTLE_ITEMS, type GameState } from '../../v5/src/engine/index';
import { canPack, itemCost, unlockedItems } from '../../v5/src/engine/quest/items';
import { bestSquad, packFor, chooseQuest } from '../../v5/src/cli/policy';
const s = JSON.parse(readFileSync(process.argv[2]!, 'utf8')) as GameState;
console.log('week', s.week, 'gold', s.gold, 'unlocked', unlockedItems(s).map(d => d.id).join(','));
for (const q of s.quest.board) {
  const e = bestSquad(s, q, false); if (!e) { console.log(q.difficulty, 'no squad'); continue; }
  const pk = packFor(s, q, e.squad);
  const why = e.squad.map(id => unlockedItems(s).map(d => { const c = canPack(s, q, id, d, {}); return c.ok ? '' : `${d.id}:${c.why}`; }).filter(Boolean)[0] ?? '').join(' | ');
  console.log(`${q.difficulty} Lv${q.level} ${q.mods.join('+')} budget ${q.budget} · empty ${e.win.toFixed(2)} · pack ${JSON.stringify(pk.items)} ${pk.win.toFixed(2)} · cost ${JSON.stringify(itemCost(s, q, BATTLE_ITEMS[1]!))} · ${why.slice(0, 200)}`);
}
console.log('chosen', JSON.stringify(chooseQuest(s)));
