// E-0370, E-0372: the quest odds against the Quest Rework's targets (the artifact v18 section 8), the five columns on auto-played states.
// Usage (from v5/): npx tsx scripts/item-calib.ts <save.json>... [--boards N] [--matched] [--p path=value ...] [--set medium=3.5,hard=3]
// Every Arsenal upgrade unlocked and every item good stocked, the War Room's ladder open (tier 4), so it measures the pack's power, not
// the economy. Columns, each on the auto-player's squad for the card (bestSquad) unless said:
//   empty    nothing packed
//   basics   the auto-player's best pack of T1 and T2 items only (packFor with only those unlocked)
//   wrong    each merc a T3 item of its class that counters nothing on the card (a poison or blessing for a mod the card lacks, a bomb
//            of a resisted element, a scroll on a card with no Swarm)
//   right    the auto-player's pack with everything unlocked (a nightmare's softener in), the price gate off; `noSoft` the same with T4 locked
//   matched  the best squad of the roster's top fighters (up to 5, by level), each with its own right pack (--matched)
// Injuries: the mean share of the squad injured a run (downs / squad size), empty and with the basics. Also the empty column's spread.
// Reads only; writes nothing. BYMOD=1 prints the columns per mod; VERBOSE=1 every card.
import { readFileSync } from 'node:fs';
import { BATTLE_ITEMS, P, estimateQuest, type GameState } from '../src/engine/index';
import type { Quest } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base/actions';
import { makeBoard } from '../src/engine/quest/board';
import { seedRng } from '../src/engine/rng';
import { answers, canCarry } from '../src/engine/quest/items';
import { HABITS, bestSquad, packFor } from '../src/cli/policy';

const args = process.argv.slice(2), files = args.filter(a => a.endsWith('.json'));
const boards = Number(args.includes('--boards') ? args[args.indexOf('--boards') + 1] : 6), matched = args.includes('--matched');
HABITS.itemCostShare = 0; HABITS.itemMinGain = -1; HABITS.easyPackBelow = 2; // the full pack: only an item that lowers the odds is left home
const sets: string[] = [];
for (let i = 0; i < args.length; i++) if (args[i] === '--p') {
  const [path, v] = args[i + 1]!.split('='); const ks = path!.split('.'); let o: any = P; for (const k of ks.slice(0, -1)) o = o[k];
  o[ks.at(-1)!] = Number(v); sets.push(args[i + 1]!);
}
if (args.includes('--set')) for (const kv of args[args.indexOf('--set') + 1]!.split(',')) { const [k, v] = kv.split('='); (P.quest.enemyBudget as Record<string, number>)[k!] = Number(v); sets.push(`enemyBudget.${kv}`); }

type Row = { empty: number[]; basics: number[]; wrong: number[]; right: number[]; noSoft: number[]; match: number[]; injE: number[]; injB: number[]; n: number[] };
const row = (): Row => ({ empty: [], basics: [], wrong: [], right: [], noSoft: [], match: [], injE: [], injB: [], n: [] });
const rows: Record<string, Row> = {}, byMod: Record<string, Row> = {};
/** The Arsenal's unlocks: every one, or only those of items up to `tier`. */
function unlock(s: GameState, tier: number): void {
  const a = s.base.buildings['Arsenal'] ?? (s.base.buildings['Arsenal'] = makeBuilding('Arsenal', 99));
  a.tier = 4; for (const t of ['t2', 't3', 't4']) a.nodes[t] = 1;
  for (const d of BATTLE_ITEMS) a.nodes[`special:${d.unlock}`] = d.tier <= tier ? 1 : 0;
}
/** Each merc a T3 item of its class that counters nothing here (the wrong pick); none for a merc with no such item. */
function wrongPack(s: GameState, q: Quest, squad: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of squad) {
    const m = s.roster.mercs.find(x => x.id === id)!;
    const d = BATTLE_ITEMS.find(x => x.tier === 3 && canCarry(m, x) && !answers(s, q, x, id).counters.length && !answers(s, q, x, id).helps.length && x.type !== q.weak);
    if (d) out[id] = d.id;
  }
  return out;
}
const t0 = Date.now();
for (const f of files) {
  const s = structuredClone(JSON.parse(readFileSync(f, 'utf8')) as GameState);
  unlock(s, 4);
  const w = s.base.buildings['War Room']!; w.tier = 4; for (const n of ['t2', 't3', 't4', 'special:Medium quests', 'special:Hard quests', 'special:Nightmare quests', 'special:Squads of three']) w.nodes[n] = 1;
  for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 999;
  const fighters = s.roster.mercs.filter(m => m.battle.length && m.injuries.length < 2).sort((x, y) => y.level - x.level).slice(0, 5);
  for (let k = 0; k < boards; k++) {
    s.rng = seedRng(1000 + k);
    unlock(s, 4);
    s.quest.board = makeBoard(s);
    for (const q of s.quest.board) {
      const e = bestSquad(s, q, false);
      if (!e) continue;
      s.quest.plan = { quest: q.id, squad: e.squad };
      unlock(s, 4);
      const e0 = estimateQuest(s, q, e.squad);
      // the auto-player's pick (chooseQuest): a finalist squad whose pack reads better goes instead
      let pk = packFor(s, q, e.squad), sq = e.squad;
      for (const alt of e.alts ?? []) { const p2 = packFor(s, q, alt); if (p2.win > pk.win + HABITS.itemMinGain && p2.win > pk.win) { pk = p2; sq = alt; } }
      const right = estimateQuest(s, q, sq, undefined, pk.items).win;
      const wrong = estimateQuest(s, q, e.squad, undefined, wrongPack(s, q, e.squad)).win;
      let match = right;
      if (matched && q.difficulty !== 'easy' && fighters.length > q.size) {
        const combos: string[][] = [];
        const rec = (i: number, cur: string[]): void => { if (cur.length === q.size) { combos.push(cur); return; } for (let j = i; j < fighters.length; j++) rec(j + 1, [...cur, fighters[j]!.id]); };
        rec(0, []);
        for (const c of combos) {
          if (c.slice().sort().join() === e.squad.slice().sort().join()) continue;
          const p = packFor(s, q, c), v = estimateQuest(s, q, c, 24, p.items).win;
          if (v > match) match = v;
        }
      }
      unlock(s, 3);
      const noSoft = q.elite ? estimateQuest(s, q, sq, undefined, packFor(s, q, sq).items).win : right;
      unlock(s, 2);
      const bk = packFor(s, q, e.squad), b0 = estimateQuest(s, q, e.squad, undefined, bk.items);
      unlock(s, 4);
      const add = (r: Row): void => {
        r.empty.push(e0.win); r.basics.push(b0.win); r.wrong.push(wrong); r.right.push(right); r.noSoft.push(noSoft); r.match.push(match);
        r.injE.push(e0.downs / q.size); r.injB.push(b0.downs / q.size); r.n.push(Object.keys(pk.items).length);
      };
      add(rows[q.difficulty] ??= row());
      if (process.env.BYMOD) for (const md of [...q.mods, ...(q.resist ? ['Resist'] : [])]) add(byMod[`${q.difficulty} ${md}`] ??= row());
      if (process.env.VERBOSE) console.log(`${f.split('/').pop()} b${k} ${q.difficulty}${q.elite ? '/' + q.elite : ''} Lv${q.level} sz${q.size} ${q.family} ${q.mods.map(m => `${m}${q.stars?.[m as 'Swarm'] ?? ''}`).join('+')} weak ${q.weak} res ${q.resist}${q.stars?.Resist ?? ''}: ${[e0.win, b0.win, wrong, right, match].map(x => Math.round(x * 100)).join(' / ')} inj ${(e0.downs / q.size).toFixed(2)}/${(b0.downs / q.size).toFixed(2)} pack ${Object.values(pk.items).join(',')} basics ${Object.values(bk.items).join(',')} · squad ${e.squad.map(id => { const m = s.roster.mercs.find(x => x.id === id)!; return `${m.battle[0]?.skill ?? 'imp'}${m.level}`; }).join(' ')}`);
    }
  }
}
const mean = (x: number[]): string => `${Math.round((x.reduce((a, b) => a + b, 0) / Math.max(1, x.length)) * 100)}`.padStart(3) + '%';
const share = (x: number[], f: (v: number) => boolean): string => `${Math.round((x.filter(f).length / Math.max(1, x.length)) * 100)}%`;
console.log(`sets: ${sets.join(' ') || '-'} · enemyBudget ${JSON.stringify(P.quest.enemyBudget)} · ${Math.round((Date.now() - t0) / 1000)} s`);
console.log('difficulty    n  empty basics  wrong  right matched | injured empty / basics | empty <20% >80%');
const line = (d: string, r: Row): string => `${d.padEnd(10)} ${String(r.empty.length).padStart(4)} ${mean(r.empty)}   ${mean(r.basics)}  ${mean(r.wrong)}  ${mean(r.right)}${r.noSoft.some((v, i) => v !== r.right[i]) ? ` (no softener ${mean(r.noSoft).trim()})` : ''}  ${matched ? mean(r.match) : '  - '} | ${mean(r.injE)} / ${mean(r.injB)} | ${share(r.empty, v => v < 0.2)} ${share(r.empty, v => v > 0.8)}`;
for (const d of ['easy', 'medium', 'hard', 'nightmare']) if (rows[d]) console.log(line(d, rows[d]!));
if (process.env.BYMOD) for (const [k, r] of Object.entries(byMod).sort()) console.log('  ' + line(k, r));
