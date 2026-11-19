// engine/quest/pay: a quest card's reward, stated whole when the card is made (the designer, 2026-11-20: "i thought quests explicitly
// say that in the reward ... eg a quest says 50 gold, 3 wood"; "some gives only gold, some divide gold and other rewards like
// materials. most should at least half of its reward as gold, intention is player buy the missing goods in market"). Each card is
// dealt a reward kind (P.quest.rewardKinds): all gold, or gold and its tier's build materials (P.quest.rewardMaterialsShare of the
// pay). A run pays its banked share of that reward (the fights won, a check's gain or stake), × the squad's CHA and traits (D-0298).

import { P } from '../params';
import { goodValue } from '../base/tree';
import { hash } from '../util';
import type { GameState, Quest, QuestPay, RewardKind, Run } from '../types';

/** The card's gold on the line: its fights' gold, before Favourable Omens (what a run banks fight by fight; a check moves it). */
export const fightsGold = (q: Quest): number => q.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.gold : 0), 0);

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** The tier of a quest's level (P.quest.tierStart): its build materials are that tier's (D-1054). */
export const questTier = (q: Quest): number => P.quest.tierStart.filter(l => q.level >= l).length || 1;

/** A card's reward kind, by P.quest.rewardKinds' weights, hashed from the seed and the card's id (no draw from the game's rng). */
export function rewardKind(s: GameState, q: Quest): RewardKind {
  const w = P.quest.rewardKinds, total = w.gold + w.materials;
  if (total <= 0) return 'gold';
  return (hash(`${s.seed}:reward:${q.id}`) / 2 ** 32) * total < w.gold ? 'gold' : 'materials';
}

/**
 * The card's whole reward for a full win, before the squad's CHA: the pay (the fights' gold × Favourable Omens, D-0406); a 'materials'
 * card pays P.quest.rewardMaterialsShare of it in its tier's build materials (P.base.costMaterials, split evenly by value, units to the
 * hundredth), the rest in gold; a 'gold' card all in gold. Set when the card is made.
 */
export function cardPay(s: GameState, q: Quest, kind: RewardKind = rewardKind(s, q)): QuestPay {
  const of = fightsGold(q), pay = Math.round(of * (q.goldMult ?? 1)), materials: Record<string, number> = {};
  const matGold = kind === 'materials' ? Math.min(pay, Math.round(pay * P.quest.rewardMaterialsShare)) : 0;
  if (matGold > 0) {
    const ms = P.base.costMaterials[questTier(q) - 1] ?? [];
    for (const g of ms) { const n = r2(matGold / P.base.wpToGold / ms.length / goodValue(g)); if (n > 0) materials[g] = (materials[g] ?? 0) + n; }
  }
  return { kind, of, gold: pay - (Object.keys(materials).length ? matGold : 0), materials };
}

/** A card's reward: the one stated on it (a quest made outside the board, a test's, is split now). */
export const payOf = (s: GameState, q: Quest): QuestPay => q.pay ?? cardPay(s, q);

/** A part of a reward: `k` × its gold (whole) and material units (to the hundredth), the ones that round to nothing left out. */
export interface PayPart { gold: number; materials: Record<string, number> }
export function scalePay(p: PayPart, k: number): PayPart {
  return { gold: Math.round(p.gold * k), materials: Object.fromEntries(Object.entries(p.materials).map(([x, n]) => [x, r2(n * k)] as [string, number]).filter(([, n]) => n > 0)) };
}

/** The share of a card's reward an amount of its gold on the line is (a fight's gold, a check's gain or stake; 0 on a card with none). */
export const payShare = (p: QuestPay, amount: number): number => (p.of > 0 ? amount / p.of : 0);

/** A run's reward banked so far, before the squad's CHA: the banked gold's share of the card's reward. */
export const bankedPay = (s: GameState, run: Run): PayPart => { const p = payOf(s, run.quest); return p.of > 0 ? scalePay(p, payShare(p, run.banked.gold)) : { gold: run.banked.gold, materials: {} }; };

const u1 = (n: number): string => String(Math.round(n * 10) / 10);
const words = (g: Record<string, number>): string[] => Object.entries(g).filter(([, n]) => Math.round(n * 10) > 0).map(([x, n]) => `${u1(n)} ${x}`);
/** A reward in words, both UIs' text: "70 gold + 4 wood (build materials)", or "140 gold". */
export function payText(p: PayPart): string {
  const mats = words(p.materials);
  return [`${p.gold} gold`, mats.length ? `${mats.join(', ')} (build materials)` : ''].filter(Boolean).join(' + ');
}
/** A part of a reward in short words (a run's log line): "15 gold, 1.2 wood". */
export const payShort = (p: PayPart): string => [`${p.gold} gold`, ...words(p.materials)].join(', ');

/** Every good a run brought home: its drops and, once banked, the reward's materials (the report's and the bench's tally). */
export function runGoods(run: Run): Record<string, number> {
  const out = { ...run.banked.goods };
  for (const [x, n] of Object.entries(run.payout?.materials ?? {})) out[x] = r2((out[x] ?? 0) + n);
  return out;
}
