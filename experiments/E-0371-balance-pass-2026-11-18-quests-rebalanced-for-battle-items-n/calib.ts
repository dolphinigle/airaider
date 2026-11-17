// E-0371: the quest odds against the Quest Rework's targets (the artifact section 8), the four columns on auto-played states.
// Usage (from v5/): npx tsx ../experiments/E-0371-*/calib.ts <save.json>... [--boards N] [--matched] [--p path=value ...]
// Every Arsenal upgrade unlocked and every item good stocked, the War Room's ladder open, so it measures the pack's power, not
// the economy. Columns: empty (the auto-player's squad, nothing packed), wrong (each merc a T1/T2 general item that answers
// nothing on the card), right (the auto-player's pack for that squad, its price gate off), matched (the best squad of the
// roster's top fighters, each with its own best pack). Also the spread of the empty odds (share of cards under 20% / over 80%).
import { readFileSync } from 'node:fs';
import { BATTLE_ITEMS, P, estimateQuest, type GameState } from '../../v5/src/engine/index';
import { makeBuilding } from '../../v5/src/engine/base/actions';
import { makeBoard } from '../../v5/src/engine/quest/board';
import { seedRng } from '../../v5/src/engine/rng';
import { answers, canCarry } from '../../v5/src/engine/quest/items';
import { HABITS, bestSquad, packFor } from '../../v5/src/cli/policy';

const args = process.argv.slice(2), files = args.filter(a => a.endsWith('.json'));
const boards = Number(args.includes('--boards') ? args[args.indexOf('--boards') + 1] : 6), matched = args.includes('--matched');
HABITS.itemCostShare = 0; HABITS.itemMinGain = -1; // the full pack: only an item that lowers the odds is left home
const sets: string[] = [];
for (let i = 0; i < args.length; i++) if (args[i] === '--p') {
  const [path, v] = args[i + 1]!.split('='); const ks = path!.split('.'); let o: any = P; for (const k of ks.slice(0, -1)) o = o[k];
  o[ks.at(-1)!] = Number(v); sets.push(args[i + 1]!);
}
type Row = { empty: number[]; wrong: number[]; right: number[]; match: number[]; n: number[] };
const rows: Record<string, Row> = {};
const byMod: Record<string, Row> = {};
const t0 = Date.now();
for (const f of files) {
  const s = structuredClone(JSON.parse(readFileSync(f, 'utf8')) as GameState);
  const a = s.base.buildings['Arsenal'] ?? (s.base.buildings['Arsenal'] = makeBuilding('Arsenal', 99));
  a.tier = 4; for (const t of ['t2', 't3', 't4']) a.nodes[t] = 1;
  for (const d of BATTLE_ITEMS) a.nodes[`special:${d.unlock}`] = 1;
  const w = s.base.buildings['War Room']!; w.tier = Math.max(w.tier, 3); for (const n of ['t2', 't3', 'special:Medium quests', 'special:Hard quests', 'special:Nightmare quests', 'special:Squads of three']) w.nodes[n] = 1;
  for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 999;
  const fighters = s.roster.mercs.filter(m => m.battle.length && m.injuries.length < 2).sort((x, y) => y.level - x.level).slice(0, 5);
  for (let k = 0; k < boards; k++) {
    s.rng = seedRng(1000 + k);
    s.quest.board = makeBoard(s);
    for (const q of s.quest.board) {
      if (q.difficulty === 'easy') continue;
      const e = bestSquad(s, q, false);
      if (!e) continue;
      s.quest.plan = { quest: q.id, squad: e.squad };
      const empty = estimateQuest(s, q, e.squad).win, pk = packFor(s, q, e.squad), right = estimateQuest(s, q, e.squad, undefined, pk.items).win;
      const wrongItems: Record<string, string> = {};
      for (const id of e.squad) {
        const m = s.roster.mercs.find(x => x.id === id)!;
        const d = ['whetstone', 'jack', 'bandages', 'draught'].map(x => BATTLE_ITEMS.find(y => y.id === x)!).find(x => canCarry(m, x) && !answers(s, q, x, id).length);
        if (d) wrongItems[id] = d.id;
      }
      const wrong = estimateQuest(s, q, e.squad, undefined, wrongItems).win;
      let match = right;
      if (matched && fighters.length > q.size) {
        const combos: string[][] = [];
        const rec = (i: number, cur: string[]): void => { if (cur.length === q.size) { combos.push(cur); return; } for (let j = i; j < fighters.length; j++) rec(j + 1, [...cur, fighters[j]!.id]); };
        rec(0, []);
        for (const c of combos) {
          if (c.slice().sort().join() === e.squad.slice().sort().join()) continue;
          const p = packFor(s, q, c), v = estimateQuest(s, q, c, 24, p.items).win;
          if (v > match) match = v;
        }
      }
      const r = (rows[q.difficulty] ??= { empty: [], wrong: [], right: [], match: [], n: [] });
      r.empty.push(empty); r.wrong.push(wrong); r.right.push(right); r.match.push(match); r.n.push(Object.keys(pk.items).length);
      if (q.difficulty !== 'nightmare') for (const md of [...q.mods, ...(q.resist ? ['res ' + q.resist] : [])]) { const x = (byMod[`${q.difficulty} ${md}`] ??= { empty: [], wrong: [], right: [], match: [], n: [] }); x.empty.push(empty); x.wrong.push(wrong); x.right.push(right); }
      if (process.env.VERBOSE) console.log(`${f.split('/').pop()} b${k} ${q.difficulty}${q.elite ? '/' + q.elite : ''} Lv${q.level} sz${q.size} ${q.family} mods ${q.mods.join('+')} weak ${q.weak} res ${q.resist}: ${[empty, wrong, right, match].map(x => Math.round(x * 100)).join(' / ')} pack ${Object.values(pk.items).join(',')} · squad ${e.squad.map(id => { const m = s.roster.mercs.find(x => x.id === id)!; return `${m.battle[0]?.skill ?? 'imp'}${m.level}`; }).join(' ')}`);
    }
  }
}
const mean = (x: number[]): string => `${Math.round((x.reduce((a, b) => a + b, 0) / Math.max(1, x.length)) * 100)}`.padStart(3) + '%';
const share = (x: number[], f: (v: number) => boolean): string => `${Math.round((x.filter(f).length / Math.max(1, x.length)) * 100)}%`;
console.log(`sets: ${sets.join(' ') || '-'} · enemyBudget ${JSON.stringify(P.quest.enemyBudget)} · ${Math.round((Date.now() - t0) / 1000)} s`);
for (const d of ['medium', 'hard', 'nightmare']) {
  const r = rows[d]; if (!r) continue;
  console.log(`${d.padEnd(9)} n ${String(r.empty.length).padStart(3)} · empty ${mean(r.empty)} · wrong ${mean(r.wrong)} · right ${mean(r.right)}${matched ? ` · matched ${mean(r.match)}` : ''} · items ${(r.n.reduce((a, b) => a + b, 0) / r.n.length).toFixed(1)} · empty <20% ${share(r.empty, v => v < 0.2)} >80% ${share(r.empty, v => v > 0.8)} · right <20% ${share(r.right, v => v < 0.2)} >80% ${share(r.right, v => v > 0.8)}`);
}
if (process.env.BYMOD) for (const [k, r] of Object.entries(byMod).sort()) console.log(`  ${k.padEnd(24)} n ${String(r.empty.length).padStart(3)} · empty ${mean(r.empty)} · wrong ${mean(r.wrong)} · right ${mean(r.right)}`);
