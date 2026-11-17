// E-0371 probe: one card, every single item on every squad merc, the odds (from v5/: npx tsx ../experiments/E-0371-*/probe.ts <save> <board k> <card i> [--p ...])
import { readFileSync } from 'node:fs';
import { BATTLE_ITEMS, P, estimateQuest, type GameState } from '../../v5/src/engine/index';
import { makeBuilding } from '../../v5/src/engine/base/actions';
import { makeBoard } from '../../v5/src/engine/quest/board';
import { seedRng } from '../../v5/src/engine/rng';
import { canCarry } from '../../v5/src/engine/quest/items';
import { bestSquad } from '../../v5/src/cli/policy';
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) if (args[i] === '--p') { const [path, v] = args[i + 1]!.split('='); const ks = path!.split('.'); let o: any = P; for (const k of ks.slice(0, -1)) o = o[k]; o[ks.at(-1)!] = Number(v); }
const s = structuredClone(JSON.parse(readFileSync(args[0]!, 'utf8')) as GameState);
const a = s.base.buildings['Arsenal'] ?? (s.base.buildings['Arsenal'] = makeBuilding('Arsenal', 99));
a.tier = 4; for (const d of BATTLE_ITEMS) a.nodes[`special:${d.unlock}`] = 1;
const w = s.base.buildings['War Room']!; w.tier = Math.max(w.tier, 3); for (const n of ['t2', 't3', 'special:Medium quests', 'special:Hard quests', 'special:Nightmare quests', 'special:Squads of three']) w.nodes[n] = 1;
for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 999;
s.rng = seedRng(1000 + Number(args[1])); s.quest.board = makeBoard(s);
const q = s.quest.board[Number(args[2])]!, e = bestSquad(s, q, false)!;
const mult = Number(process.env.MULT ?? 1); (P.quest.enemyBudget as any)[q.difficulty] *= mult;
console.log(q.difficulty, q.level, q.mods, q.weak, q.resist, 'squad', e.squad.map(id => { const m = s.roster.mercs.find(x => x.id === id)!; return `${m.name} ${m.battle[0]?.skill}${m.level} ${m.battle[0]?.move ?? ''}`; }).join(' | '));
console.log('empty', estimateQuest(s, q, e.squad, 64).win.toFixed(2));
for (const id of e.squad) { const m = s.roster.mercs.find(x => x.id === id)!; console.log(m.name, BATTLE_ITEMS.filter(d => canCarry(m, d)).map(d => `${d.id} ${estimateQuest(s, q, e.squad, 64, { [id]: d.id }).win.toFixed(2)}`).join(' · ')); }
import { HABITS, packFor } from '../../v5/src/cli/policy';
HABITS.itemCostShare = 0; HABITS.itemMinGain = 0.005;
const pk = packFor(s, q, e.squad); console.log('packFor', pk);
import { unlockedItems, canPack } from '../../v5/src/engine/quest/items';
console.log('unlocked', unlockedItems(s).map(d => d.id).join(','));
console.log('venom canPack', canPack(s, q, e.squad[0]!, BATTLE_ITEMS.find(d => d.id === 'venom')!, {}));
