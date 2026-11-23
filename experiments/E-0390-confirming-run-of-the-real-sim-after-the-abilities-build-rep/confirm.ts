// E-0390 (copied from E-0387's confirm-build3.ts, D-1109): the same confirming run after the abilities build, report only, no tuning.
// The one change: a merc is built as fightMerc builds it now (R102): the Attack ability (100% on the front foe) at P.foes.cooldown, its
// hit Y x cd / 1.1 (the place passive) and its damage a second (its HPS) Y / 1.1, x the Whetstone where carried.
// E-0387 Build 3's one confirming run of the real sim (report only, no tuning): the table's balanced squad (Build 1's confirm.ts) on 3
// generated quests per difficulty at Lv 6/11/16/21. Balanced merc: X = 50 x base WP, Y = 5 x base WP x (1 + E(d, L)) (R93-R94); the
// squad's own damage is Y ÷ the pack (R93: the items are the sim's to play), then the balanced pack (R42) as items: medium three
// Whetstones; hard two Whetstones + the T3 counter; nightmare a Whetstone + the T3 + the T4. Hard and nightmare: (a) the counters
// packed, (b) missing (that merc carries nothing). Front Melee, the rest Ranged (each +10% at its place, so hit = Y x cd / 1.1), no crit.
// The quest line as built: HP carries, a downed merc back at 1 HP, 15% of max HP healed after each won fight.
import { P } from '/home/irvan/airaider-abil/v5/src/engine/params';
import { seedRng, float, int, pick } from '/home/irvan/airaider-abil/v5/src/engine/rng';
import { balancedMerc, dealLine, fightSlots } from '/home/irvan/airaider-abil/v5/src/engine/fight/foes';
import { runFight } from '/home/irvan/airaider-abil/v5/src/engine/fight/sim';
import { BATTLE_ITEMS, BATTLE_MODS, ELITE_MODS, ENEMY_TYPES, type BattleMod, type EliteMod } from '/home/irvan/airaider-abil/v5/src/engine/data';
import type { Difficulty, FightMerc, Foe } from '/home/irvan/airaider-abil/v5/src/engine/types';

const LV = [6, 11, 16, 21];
const merc = (i: number, X: number, Y: number, item?: string): FightMerc => {
  const front = i === 0, cd = P.foes.cooldown, w = item === 'whetstone' ? 1 + P.items.whetstone : 1;
  return { id: `m${i}`, name: `m${i}`, hp: X, maxHp: X, cls: front ? 'Melee' : 'Ranged', ability: 'attack', moveName: 'x', skill: front ? 'Melee' : 'Ranged', level: 1,
    dps: (Y / 1.1) * w, hit: Math.max(1, Math.round((Y * cd) / 1.1 * w)), cooldown: cd, type: 'Physical', mods: [], crit: 0, ...(item ? { item } : {}) };
};
type Tally = { quests: number; won: number; downs: number; left: number; lens: number[] };
const tallies: Record<string, Tally> = {};
for (const d of ['easy', 'medium', 'hard', 'nightmare'] as Difficulty[]) for (const L of LV) {
  const N = d === 'easy' ? 2 : 3, { X, Y } = balancedMerc(d, L), base = Y / (P.foes.pack[d] ?? 1);
  for (let qn = 0; qn < 3; qn++) {
    const r = seedRng(1000 * L + 17 * qn + d.length);
    const [f0, f1] = P.foes.fights[d]!, fights = int(r, f0, f1), medElite = d === 'medium' && float(r) < P.foes.mediumElite;
    const slots = fightSlots(d, fights, Array.from({ length: fights }, (_, j) => d === 'hard' || d === 'nightmare' || (medElite && j === 0)));
    const q = { difficulty: d, level: L, size: N as 1 | 2 | 3, foeType: pick(r, ENEMY_TYPES).name, foeRoll: P.foes.questRoll[0] + (P.foes.questRoll[1] - P.foes.questRoll[0]) * float(r) };
    const lines = Array.from({ length: fights }, (_, j) => dealLine(r, q, j, slots[j]!, fights).map((f, i) => ({ ...f, name: `${f.ver} ${f.arch}`, id: `f${j}-${i}` }) as Foe));
    const t3: BattleMod | null = d === 'hard' || d === 'nightmare' ? pick(r, [...BATTLE_MODS]) : null, t4: EliteMod | null = d === 'nightmare' ? pick(r, [...ELITE_MODS]) : null;
    const t3Item = t3 ? BATTLE_ITEMS.find(x => x.mod === t3)!.id : undefined, t4Item = t4 ? BATTLE_ITEMS.find(x => x.elite === t4)!.id : undefined;
    for (const packed of t3 ? [true, false] : [true]) {
      // R42's balanced pack: medium three T1; hard two T1 + the T3; nightmare a T1 + the T3 + the T4 (missing: the counters stay home)
      const items: (string | undefined)[] = d === 'medium' ? ['whetstone', 'whetstone', 'whetstone'] : d === 'hard' ? [packed ? t3Item : undefined, 'whetstone', 'whetstone']
        : d === 'nightmare' ? ['whetstone', packed ? t3Item : undefined, packed ? t4Item : undefined] : [];
      const ms = Array.from({ length: N }, (_, i) => merc(i, X, base, items[i])), hp: Record<string, number> = Object.fromEntries(ms.map(m => [m.id, X]));
      const pack = Object.fromEntries(ms.filter(m => m.item).map(m => [m.id, m.item!]));
      const out: string[] = [];
      let downs = 0, won = true;
      const key = `${d}${t3 ? (packed ? ' (a) packed' : ' (b) missing') : ''}`, T = (tallies[key] ??= { quests: 0, won: 0, downs: 0, left: 0, lens: [] });
      for (let j = 0; j < fights; j++) {
        const res = runFight({ level: L, difficulty: d, mods: t3 ? [t3] : [], weak: null, resist: null, ...(t4 ? { elite: t4, soft: packed } : {}), pack, mercs: ms.map(m => ({ ...m, hp: hp[m.id]! })), foes: lines[j]! }, seedRng(7 + 31 * j + qn), { quiet: true });
        for (const x of res.mercs) { hp[x.id] = x.downed ? 1 : x.hp; if (x.downed) downs++; }
        out.push(`f${j + 1} ${slots[j]!.T}s: ${res.seconds}s ${res.outcome}`);
        T.lens.push(res.seconds);
        if (!res.won) { won = false; break; }
        if (j < fights - 1) for (const m of ms) hp[m.id] = Math.min(X, hp[m.id]! + Math.round(P.fight.healAfterFight * X));
      }
      const left = Object.values(hp).reduce((a, x) => a + x, 0) / (N * X);
      T.quests++; T.won += won ? 1 : 0; T.downs += downs; T.left += left;
      console.log(`${key.padEnd(23)} Lv${String(L).padStart(2)} N${N} ${(t3 ?? '').padEnd(15)} ${(t4 ?? '').padEnd(9)} | ${out.join(' | ')} | ${won ? 'WON' : 'lost'} downs ${downs} HP left ${(left * 100).toFixed(0)}%`);
    }
  }
}
console.log('\nsummary');
for (const [k, t] of Object.entries(tallies)) console.log(`${k.padEnd(23)} won ${t.won}/${t.quests}, downs ${t.downs} (${(t.downs / t.quests).toFixed(2)} a quest), mean HP left ${(t.left / t.quests * 100).toFixed(0)}%, fight length mean ${(t.lens.reduce((a, x) => a + x, 0) / t.lens.length).toFixed(1)} s (${Math.min(...t.lens)}-${Math.max(...t.lens)})`);
