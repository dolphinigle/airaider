// E-0370: the battle items' odds by difficulty on auto-played states (empty, wrong items, the auto-player's right pack).
// Usage: npx tsx scripts/item-calib.ts <save.json>... [--boards N]. Every Arsenal upgrade unlocked and every item good in stock,
// the War Room's board upgrades on, so the measure is the pack's power, not the economy's. Reads only; writes nothing.
import { readFileSync } from 'node:fs';
import { BATTLE_ITEMS, P, estimateQuest, type GameState } from '../src/engine/index';
import { makeBuilding } from '../src/engine/base/actions';
import { makeBoard } from '../src/engine/quest/board';
import { seedRng } from '../src/engine/rng';
import { answers, canCarry } from '../src/engine/quest/items';
import { HABITS, bestSquad, packFor } from '../src/cli/policy';

const args = process.argv.slice(2), files = args.filter(a => a.endsWith('.json')), boards = Number(args[args.indexOf('--boards') + 1] || 8);
// the pack's power, not its price: every gain counts
HABITS.itemCostShare = 0; HABITS.itemMinGain = 0.005;
// --set medium=3.5,hard=5 overrides P.quest.enemyBudget; --p items.bombPerFoe=0.1 any P path
const setArg = args[args.indexOf('--set') + 1];
if (args.includes('--set')) for (const kv of setArg!.split(',')) { const [k, v] = kv.split('='); (P.quest.enemyBudget as Record<string, number>)[k!] = Number(v); }
for (let i = 0; i < args.length; i++) if (args[i] === '--p') { const [path, v] = args[i + 1]!.split('='); const ks = path!.split('.'); let o: any = P; for (const k of ks.slice(0, -1)) o = o[k]; o[ks.at(-1)!] = Number(v); }
const rows: Record<string, { empty: number[]; wrong: number[]; right: number[]; n: number[]; heur: number[] }> = {};
for (const f of files) {
  const s0 = JSON.parse(readFileSync(f, 'utf8')) as GameState;
  const s = structuredClone(s0);
  const a = s.base.buildings['Arsenal'] ?? (s.base.buildings['Arsenal'] = makeBuilding('Arsenal', 99));
  a.tier = 4; for (const t of ['t2', 't3', 't4']) a.nodes[t] = 1;
  for (const d of BATTLE_ITEMS) a.nodes[`special:${d.unlock}`] = 1;
  const w = s.base.buildings['War Room']!; w.tier = 3; for (const n of ['t2', 't3', 'special:Medium quests', 'special:Hard quests', 'special:Nightmare quests']) w.nodes[n] = 1;
  for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 999;
  for (let k = 0; k < boards; k++) {
    s.rng = seedRng(1000 + k);
    s.quest.board = makeBoard(s);
    for (const q of s.quest.board) {
      if (q.difficulty === 'easy') continue;
      const e = bestSquad(s, q, false);
      if (!e) continue;
      s.quest.plan = { quest: q.id, squad: e.squad };
      const empty = estimateQuest(s, q, e.squad).win, pk = packFor(s, q, e.squad), right = estimateQuest(s, q, e.squad, undefined, pk.items).win;
      // wrong: each merc a general item that answers nothing on this card (Padded jack, else Bandages, else Whetstone)
      const wrongItems: Record<string, string> = {};
      for (const id of e.squad) {
        const m = s.roster.mercs.find(x => x.id === id)!;
        const d = ['jack', 'bandages', 'whetstone'].map(x => BATTLE_ITEMS.find(y => y.id === x)!).find(x => canCarry(m, x) && !answers(s, q, x, id).length);
        if (d) wrongItems[id] = d.id;
      }
      const wrong = estimateQuest(s, q, e.squad, undefined, wrongItems).win;
      // heur: every merc packs an item that answers the card (the first), else the Whetstone: the full pack a player would try
      const heurItems: Record<string, string> = {};
      for (const id of e.squad) {
        const m = s.roster.mercs.find(x => x.id === id)!, can = BATTLE_ITEMS.filter(x => canCarry(m, x));
        const d = can.find(x => x.effect === 'soften' && x.elite === q.elite) ?? can.find(x => answers(s, q, x, id).length && x.effect !== 'charm') ?? can.find(x => x.id === 'whetstone');
        if (d) heurItems[id] = d.id;
      }
      const heur = estimateQuest(s, q, e.squad, undefined, heurItems).win;
      const key = `${q.difficulty}${q.elite ? `/${q.elite}` : ''}`;
      const r = (rows[q.difficulty] ??= { empty: [], wrong: [], right: [], n: [], heur: [] });
      r.heur.push(heur); r.empty.push(empty); r.wrong.push(wrong); r.right.push(right); r.n.push(Object.keys(pk.items).length);
      if (process.env.VERBOSE) console.log(`${f.split('/').pop()} b${k} ${key} Lv${q.level} mods ${q.mods.join('+')} weak ${q.weak}: empty ${Math.round(empty * 100)} wrong ${Math.round(wrong * 100)} right ${Math.round(right * 100)} full ${Math.round(heur * 100)} pack ${Object.values(pk.items).join(',')}`);
    }
  }
}
const mean = (x: number[]): string => `${Math.round((x.reduce((a, b) => a + b, 0) / Math.max(1, x.length)) * 100)}%`;
for (const [d, r] of Object.entries(rows)) console.log(`${d.padEnd(9)} n ${String(r.empty.length).padStart(3)} · empty ${mean(r.empty)} · wrong ${mean(r.wrong)} · right ${mean(r.right)} · full pack ${mean(r.heur)} · items packed ${(r.n.reduce((a, b) => a + b, 0) / Math.max(1, r.n.length)).toFixed(1)}`);
console.log(`enemyBudget ${JSON.stringify(P.quest.enemyBudget)}`);
