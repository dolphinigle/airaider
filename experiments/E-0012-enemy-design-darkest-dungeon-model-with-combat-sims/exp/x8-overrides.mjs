// E-0012 X8 merc-side balance fixes, applied at RUNTIME so before/after can be compared (abilities.mjs / statuses.mjs stay untouched).
// Every fix rewrites MERC ability data only; foes keep their numbers. A status spec with its own pot / n overrides P.st for that use
// (engine applyStatus: spec.pot wins over P.st[k].pot), so a merc-side number never changes a foe's status.
// Each fix is a CLASS of change stated as one rule (x8-merc-balance.md), applied by formula to every card it covers, never by name.
//   applyOverrides('all') or applyOverrides(['support', 'reach']) mutates ABILITIES (and P.dotShare) in place; call it before any merc is built.
import { ABILITIES } from '../sim/abilities.mjs';
import { P } from '../sim/params.mjs';

const each = fn => { const out = []; for (const sk of Object.values(ABILITIES)) for (const ab of Object.values(sk)) { const s = fn(ab); if (s) out.push(`${ab.skill}|${ab.name}: ${s}`); } return out; };
const isAtk = ab => !!ab.power && ab.target?.side === 'foe';
const noCost = ab => !ab.cd && ab.usesBattle == null && ab.usesQuest == null;
const r2 = x => Math.round(x * 100) / 100;
const potOf = s => (s.pot ?? P.st[s.k]?.pot ?? 0) * (s.str ? P.strength[s.str] : 1);
const nOf = s => s.n ?? P.st[s.k]?.n ?? 1;

// a damage buff's payoff per target in 'attacks': the extra share of one of that ally's attacks, times the uses / rounds it lasts
const DMG_BUFF = { Emboldened: s => potOf(s), Raging: s => potOf(s), Empowered: s => potOf(s), Keen: s => potOf(s), Blessed: s => potOf(s) / P.headsBase };
const DEF_BUFF = new Set(['Braced', 'Regen', 'Leech', 'Steeled', 'Haste', 'Frostguard']);
const targetsOf = ab => (ab.target?.area === 'all' ? 3 : ab.target?.withBehind ? 2 : 1);   // 'all allies' ≈ 3 allies who attack

export const OVERRIDES = {
  // 1. A support turn pays back a turn. A card that only buffs costs the merc its attack, so its payoff must beat one attack:
  //    damage buffs total ≥ 1.5 attacks over their targets (count raised to at most 3 first, then potency); defensive buffs last ≥ 3 (DD's 3 rounds).
  support: { rule: 'pure buffs pay ≥ 1.5 attacks (damage buffs) / last 3 (defensive buffs)', apply: () => each(ab => {
    if (isAtk(ab) || ab.heal || ab.shield || !['ally', 'self'].includes(ab.target?.side) || !ab.statuses?.length) return;
    const T = targetsOf(ab), notes = [];
    ab.statuses = ab.statuses.map(s0 => {
      const s = { ...s0 }; if (s.potLost) return s;
      if (DMG_BUFF[s.k]) {
        const v = () => DMG_BUFF[s.k](s) * nOf(s) * T;
        if (v() < 1.5) { s.n = Math.min(3, Math.max(nOf(s), Math.ceil(1.5 / (DMG_BUFF[s.k](s) * T)))); }
        if (v() < 1.5) { const want = 1.5 / (nOf(s) * T); s.pot = r2(s.k === 'Blessed' ? want * P.headsBase : want); delete s.str; }
        notes.push(`${s.k} ${r2(DMG_BUFF[s.k](s0) * nOf(s0) * T)}→${r2(v())} atk (n ${nOf(s)}, pot ${r2(potOf(s))})`);
      } else if (DEF_BUFF.has(s.k) && nOf(s) < 3) { notes.push(`${s.k} n ${nOf(s)}→3`); s.n = 3; }
      return s;
    });
    return notes.join(', ');
  }) },
  // 2. Reach, area and riders are priced in one hit. A 0-cd attack is the merc's every-turn button: one hit to ANY rank from the back
  //    is ≤ 90% (front-line reach 1-2 keeps its 100%+, because the front takes the hits), and its total over all targets is ≤ 130%.
  reach: { rule: '0-cd attacks: any-rank single ≤ 90%, area total ≤ 130%', apply: () => each(ab => {
    if (!isAtk(ab) || !noCost(ab)) return;
    const t = ab.target, anyRank = !t.pick && (!t.ranks || t.ranks.length === 4), back = !ab.from.includes(1), p0 = ab.power;
    const share = t.area === 'arc' ? 1 + 2 * (ab.splash ?? 0.5) : t.area === 'chain' ? (ab.chain || [1, 0.5]).reduce((a, b) => a + b, 0) : t.area === 'pair' ? 2 : t.area === 'all' ? (t.ranks?.length || 4) : t.area === 'bounce' ? 1 + (ab.splash ?? 0.6) : 1;
    let p = p0;
    if (anyRank && back && (!t.area || t.area === 'one')) p = Math.min(p, 0.9);
    if (share > 1) p = Math.min(p, 1.3 / share);
    if (p >= p0) return; ab.power = r2(p); return `power ${p0}→${ab.power} (total ${r2(p0 * share)}→${r2(ab.power * share)})`;
  }) },
  // 2b. (variant) the same budget, softer, and paid for by the front: any-rank single ≤ 100%, area total ≤ 140%; a 0-cd card used from
  //     rank 1 that only reaches foe ranks 1-2 deals 20% more (DD: melee hits hardest because the front takes the hits).
  reachSoft: { rule: '0-cd attacks: any-rank single ≤ 100%, area total ≤ 140%', apply: () => each(ab => {
    if (!isAtk(ab) || !noCost(ab)) return;
    const t = ab.target, anyRank = !t.pick && (!t.ranks || t.ranks.length === 4), back = !ab.from.includes(1), p0 = ab.power;
    const share = t.area === 'arc' ? 1 + 2 * (ab.splash ?? 0.5) : t.area === 'chain' ? (ab.chain || [1, 0.5]).reduce((a, b) => a + b, 0) : t.area === 'pair' ? 2 : t.area === 'all' ? (t.ranks?.length || 4) : t.area === 'bounce' ? 1 + (ab.splash ?? 0.6) : 1;
    let p = p0; if (anyRank && back && (!t.area || t.area === 'one')) p = Math.min(p, 1.0); if (share > 1) p = Math.min(p, 1.4 / share);
    if (p >= p0) return; ab.power = r2(p); return `power ${p0}→${ab.power}`;
  }) },
  front: { rule: '0-cd cards used from rank 1 that reach only foe 1-2: +20% power', apply: () => each(ab => {
    if (!isAtk(ab) || !noCost(ab) || !ab.from.includes(1) || !ab.target.ranks || ab.target.ranks.some(r => r > 2)) return;
    const p0 = ab.power; ab.power = r2(p0 * 1.2); return `power ${p0}→${ab.power}`;
  }) },
  // 3. Sustain is metered. Every ally heal carries a cooldown or limited uses; a stress price alone does not meter it (it is paid between quests).
  heal: { rule: 'every ally heal has cd ≥ 1 or limited uses', apply: () => each(ab => {
    if (!ab.heal || ab.target?.side !== 'ally' || !noCost(ab)) return; ab.cd = 1; return 'cd 0→1';
  }) },
  // 4. Tank tools have teeth. A taunt makes the taunter the target, so it must also make the taunter hard to hurt (findings: taunt never worth a turn).
  taunt: { rule: 'Taunting always comes with Braced 30% for as long', apply: () => each(ab => {
    const s = ab.statuses?.find(x => x.k === 'Taunting'); if (!s || ab.statuses.some(x => x.k === 'Braced')) return;
    ab.statuses = [...ab.statuses, { k: 'Braced', n: nOf(s), pot: 0.3, ...(s.to ? { to: s.to } : {}) }]; return `+ Braced 30% ×${nOf(s)}`;
  }) },
  // 5. One 'takes more' status. Mark and Exposed were two names for one effect; Exposed is it (strongest refresh wins, never stacks),
  //    Mark becomes what it is in DD: a tag that payoffs and foe targeting read, no effect alone.
  exposed: { rule: "Mark = a tag (no effect alone) + Exposed at Mark's old size", apply: () => each(ab => {
    if (!ab.statuses?.some(s => s.k === 'Mark')) return; const m = ab.statuses.find(s => s.k === 'Mark');
    ab.statuses = [...ab.statuses.map(s => (s.k === 'Mark' ? { ...s, pot: 0, str: undefined } : s)), { k: 'Exposed', n: nOf(m), pot: r2(potOf(m)), ...(m.to ? { to: m.to } : {}) }];
    return `Mark ${r2(potOf(m))}→tag + Exposed ${r2(potOf(m))}`;
  }) },
  // 6. Delayed damage pays interest. A DoT is damage later that skips defense; its 3 ticks total 75% of the applying hit (was 45%), so a
  //    DoT rider is worth about half a hit after its delay and a light-hit + strong-DoT card about 1.2 hits.
  dot: { rule: 'merc DoT per tick 15% → 25% of the hit (3 ticks = 75%)', apply: () => { const o = P.dotShare; P.dotShare = 0.25; return [`P.dotShare ${o}→0.25`]; } },
};
export const ORDER = ['support', 'reach', 'heal', 'taunt', 'exposed', 'dot'];   // 'all'; reachSoft and front are variants tested apart

export function applyOverrides(list = 'all') {
  const names = list === 'all' ? ORDER : [].concat(list).filter(Boolean), log = [];
  for (const n of names) { const o = OVERRIDES[n]; if (!o) throw new Error('no override ' + n); log.push(...(o.apply() || []).map(x => `${n}: ${x}`)); }
  return log;
}

if (import.meta.url === `file://${process.argv[1]}`) { const log = applyOverrides(process.argv[2] || 'all'); console.log(log.join('\n') + `\n${log.length} edits`); }
