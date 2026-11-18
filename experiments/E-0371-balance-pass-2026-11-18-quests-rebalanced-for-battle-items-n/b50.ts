// E-0371: each card's break-even enemy budget (the budget at which the squad wins half its runs), empty, with the wrong (general)
// pack and with the right pack (the auto-player's, chosen at the card's own budget). The odds of a card are a steep step in the
// budget, so the step's place is the clean read: the cards' spread (sd of log b50 empty) against each pack's shift (mean log ratio).
// Usage (from v5/): npx tsx ../experiments/E-0371-*/b50.ts <save.json>... [--boards N] [--p path=value ...]
import { readFileSync } from 'node:fs';
import { BATTLE_ITEMS, P, estimateQuest, type GameState } from '../../v5/src/engine/index';
import { makeBuilding } from '../../v5/src/engine/base/actions';
import { makeBoard } from '../../v5/src/engine/quest/board';
import { seedRng } from '../../v5/src/engine/rng';
import { answers, canCarry } from '../../v5/src/engine/quest/items';
import { HABITS, bestSquad, packFor } from '../../v5/src/cli/policy';
import type { Quest } from '../../v5/src/engine/types';

const args = process.argv.slice(2), files = args.filter(a => a.endsWith('.json'));
const boards = Number(args.includes('--boards') ? args[args.indexOf('--boards') + 1] : 6);
HABITS.itemCostShare = 0; HABITS.itemMinGain = -1; // the full pack: only an item that lowers the odds is left home
const sets: string[] = [];
for (let i = 0; i < args.length; i++) if (args[i] === '--p') {
  const [path, v] = args[i + 1]!.split('='); const ks = path!.split('.'); let o: any = P; for (const k of ks.slice(0, -1)) o = o[k];
  o[ks.at(-1)!] = Number(v); sets.push(args[i + 1]!);
}
const EB = P.quest.enemyBudget as Record<string, number>;
function b50(s: GameState, q: Quest, squad: string[], items?: Record<string, string>): number {
  const base = EB[q.difficulty]!;
  let lo = Math.log(0.25), hi = Math.log(4);
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2; EB[q.difficulty] = base * Math.exp(mid);
    const w = estimateQuest(s, q, squad, 24, items).win;
    if (w >= 0.5) lo = mid; else hi = mid;
  }
  EB[q.difficulty] = base;
  return (lo + hi) / 2; // log of the multiplier on the card's budget at which it reads 50%
}
type R = { e: number[]; w: number[]; r: number[]; p: number[] };
const rows: Record<string, R> = {}, byMod: Record<string, R> = {};
const cards: { st: string; mods: string[]; e: number; r: number }[] = [];
for (const f of files) {
  const s = structuredClone(JSON.parse(readFileSync(f, 'utf8')) as GameState);
  const a = s.base.buildings['Arsenal'] ?? (s.base.buildings['Arsenal'] = makeBuilding('Arsenal', 99));
  a.tier = 4; for (const t of ['t2', 't3', 't4']) a.nodes[t] = 1;
  for (const d of BATTLE_ITEMS) a.nodes[`special:${d.unlock}`] = 1;
  const wr = s.base.buildings['War Room']!; wr.tier = Math.max(wr.tier, 3); for (const n of ['t2', 't3', 'special:Medium quests', 'special:Hard quests', 'special:Nightmare quests', 'special:Squads of three']) wr.nodes[n] = 1;
  for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 999;
  for (let k = 0; k < boards; k++) {
    s.rng = seedRng(1000 + k);
    s.quest.board = makeBoard(s);
    for (const q of s.quest.board) {
      if (q.difficulty === 'easy' && !process.env.EASY) continue;
      const e = bestSquad(s, q, false);
      if (!e) continue;
      s.quest.plan = { quest: q.id, squad: e.squad };
      const be0 = b50(s, q, e.squad);
      // the pack chosen where the card reads about half (at its own budget a sure or a lost card packs nothing)
      EB[q.difficulty] = EB[q.difficulty]! * Math.exp(be0 + 0.25);
      const pk = packFor(s, q, e.squad);
      EB[q.difficulty] = EB[q.difficulty]! / Math.exp(be0 + 0.25);
      const wrongItems: Record<string, string> = {};
      for (const id of e.squad) {
        const m = s.roster.mercs.find(x => x.id === id)!;
        const d = ['whetstone', 'jack', 'bandages', 'draught'].map(x => BATTLE_ITEMS.find(y => y.id === x)!).find(x => canCarry(m, x) && !answers(s, q, x, id).length);
        if (d) wrongItems[id] = d.id;
      }
      const be = be0, bw = b50(s, q, e.squad, wrongItems), br = b50(s, q, e.squad, pk.items);
      // plain: the card with its mods' mechanics off and their threat kept (what a perfect answer to every mod would reach)
      const qp = { ...q, mods: [], foeMult: (q.foeMult ?? 1) * q.mods.reduce((a, m) => a * (P.fight.modThreat[m] ?? 1), 1) } as Quest;
      const bp = b50(s, qp, e.squad);
      const add = (o: Record<string, R>, key: string): void => { const x = (o[key] ??= { e: [], w: [], r: [], p: [] }); x.e.push(be); x.w.push(bw); x.r.push(br); x.p.push(bp); };
      add(rows, q.difficulty);
      if (q.difficulty === 'medium' || q.difficulty === 'hard') cards.push({ st: `${f}|${q.difficulty}`, mods: [...q.mods], e: be, r: br });
      for (const md of q.mods) add(byMod, `${q.difficulty} ${md}`);
      add(byMod, `${q.difficulty} @${f.split('/').pop()} Lv${q.level}`);
      add(byMod, `${q.difficulty} squad ${[...new Set(e.squad.map(id => s.roster.mercs.find(x => x.id === id)!.battle[0]?.skill ?? 'imp'))].sort().join('+')}`);
      if (process.env.VERBOSE) console.log(`${f.split('/').pop()} b${k} ${q.difficulty}${q.elite ? '/' + q.elite : ''} Lv${q.level} ${q.mods.join('+')} weak ${q.weak} res ${q.resist} foes ${q.nodes.filter(n => n.kind === 'fight').map(n => (n as any).foes).join('/')} gates ${q.nodes.filter(n => n.kind === 'check' && (n as any).failsQuest).length} ★${q.star} sq ${e.squad.map(id => s.roster.mercs.find(x => x.id === id)!.battle[0]?.skill ?? 'imp').join('')}: b50 e ${be.toFixed(2)} w ${bw.toFixed(2)} r ${br.toFixed(2)} pack ${Object.values(pk.items).join(',')}`);
    }
  }
}
const mean = (x: number[]): number => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length);
const sd = (x: number[]): number => Math.sqrt(mean(x.map(v => (v - mean(x)) ** 2)));
const f2 = (v: number): string => (v >= 0 ? ' ' : '') + v.toFixed(2);
console.log(`sets: ${sets.join(' ') || '-'} · enemyBudget ${JSON.stringify(EB)} · log b50 (0 = the card's own budget wins half)`);
const line = (k: string, r: R): string => `${k.padEnd(30)} n ${String(r.e.length).padStart(3)} · empty ${f2(mean(r.e))} sd ${sd(r.e).toFixed(2)} · wrong +${(mean(r.w) - mean(r.e)).toFixed(2)} · right +${(mean(r.r) - mean(r.e)).toFixed(2)} (sd ${sd(r.r.map((v, i) => v - r.e[i]!)).toFixed(2)}) · plain +${(mean(r.p) - mean(r.e)).toFixed(2)} sd ${sd(r.p).toFixed(2)}`;
for (const d of ['easy', 'medium', 'hard', 'nightmare']) if (rows[d]) console.log(line(d, rows[d]!));
if (process.env.BYMOD) for (const [k, r] of Object.entries(byMod).sort()) console.log('  ' + line(k, r));
// the mods' even threat (D-0310): each mod's mean residual of log b50 empty, the state-and-difficulty mean taken out, fitted by
// backfitting (a hard card holds two mods); a mod whose cards break even higher is too easy: its threat x exp(coef)
if (process.env.FIT) {
  const ms = [...new Set(cards.flatMap(c => c.mods))], coef: Record<string, number> = Object.fromEntries(ms.map(m => [m, 0]));
  for (let it = 0; it < 20; it++) {
    const adj = cards.map(c => c.e - c.mods.reduce((a, m) => a + coef[m]!, 0));
    const stMean: Record<string, number[]> = {};
    cards.forEach((c, i) => (stMean[c.st] ??= []).push(adj[i]!));
    for (const m of ms) {
      const res = cards.map((c, i) => ({ c, v: c.e - stMean[c.st]!.reduce((a, b) => a + b, 0) / stMean[c.st]!.length - c.mods.filter(x => x !== m).reduce((a, x) => a + coef[x]!, 0) })).filter(x => x.c.mods.includes(m));
      coef[m] = res.reduce((a, x) => a + x.v, 0) / res.length;
    }
    const mu = ms.reduce((a, m) => a + coef[m]!, 0) / ms.length; for (const m of ms) coef[m]! -= mu;
  }
  const resid = cards.map(c => { const xs = cards.filter(d => d.st === c.st); return c.e - c.mods.reduce((a, m) => a + coef[m]!, 0) - xs.reduce((a, d) => a + d.e - d.mods.reduce((b, m) => b + coef[m]!, 0), 0) / xs.length; });
  console.log('mod coef', JSON.stringify(Object.fromEntries(ms.map(m => [m, +coef[m]!.toFixed(2)]))), '· within-state sd left', sd(resid).toFixed(2));
  console.log('suggested modThreat', JSON.stringify(Object.fromEntries(ms.map(m => [m, +((P.fight.modThreat[m] ?? 1) * Math.exp(coef[m]!)).toFixed(3)]))));
}
