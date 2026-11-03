// E-0047: what Desperate Attack's haste (D-0333: below half max HP all the merc's cooldowns run twice as fast) is worth, in
// %/s on D-0306's table, measured in the fight sim. Run from v5/: npx tsx ../experiments/E-0047-v5-desperate-attack-haste-worth-d-0333/haste.mts
// A bare merc (base damage 10/s, 100 HP, no crit) with a loadout fights foes sized so the reference loadout wins about half;
// a loadout's output = damage dealt ÷ fight seconds, in %/s of base. An ability's measured worth = the output it adds over the
// loadout without it, scaled so the 100%/s reference ability adds 100.
import { runFight } from '../../v5/src/engine/fight';
import { ABILITIES, ABILITY_DATA, type DamageType } from '../../v5/src/engine/data';
import { seedRng } from '../../v5/src/engine/rng';
import type { FightEvent, FightMerc, Foe } from '../../v5/src/engine/types';

const N = 4000, BASE = 10;
const REF = 'dual-wield/quick-strike', DESP = 'berserk/desperate-attack', OTHER = 'animal-companion/heavy-strike';
const ab = (a: string): FightMerc['abilities'][number] => {
  const def = ABILITIES[a]!, sk = ABILITY_DATA.skills.find(s => s.abilities.includes(def))!;
  return { id: a, name: def.name, skill: sk.skill, level: 1, baseDps: BASE, damageType: sk.damageType as DamageType, cooldown: def.cooldown, hit: (def.pctPerSec / 100) * def.cooldown * BASE, mods: [] };
};
const merc = (id: string, abs: string[]): FightMerc => ({ id, name: id, hp: 100, maxHp: 100, damageMult: 1, dodge: 0, damageTaken: 1, crit: 0, abilities: abs.map(ab) });
const foes = (n: number, hpEach: number, dps: number): Foe[] => Array.from({ length: n }, (_, i) => ({ id: `f${i}`, name: `f${i}`, hp: hpEach, maxHp: hpEach, hit: (dps / n) * 3, timer: 3, boss: false }));

/** mean output (%/s of base) of merc `who`, the win rate, and the share of its fight time spent below half HP */
function measure(squad: string[][], who: number, foeHp: number, foeDps: number): { out: number; win: number; low: number } {
  let dmg = 0, secs = 0, wins = 0, low = 0;
  for (let k = 0; k < N; k++) {
    const ms = squad.map((abs, i) => merc(`m${i}`, abs));
    const r = runFight({ level: 1, star: 1, mercs: ms, foes: foes(3, foeHp / 3, foeDps), mods: [], weak: null, resist: null, immune: false }, seedRng(1000 + k));
    const id = `m${who}`;
    let hp = 100, last = 0, below = 0, end = r.seconds;
    for (const e of r.events as FightEvent[]) {
      if (e.t === 'hit' && e.from === id) dmg += e.amount;
      if (e.t === 'hit' && e.to === id && !e.dodged) { if (hp < 50) below += e.at - last; last = e.at; hp = e.hp; }
      if (e.t === 'down' && e.unit === id) end = e.at;
    }
    if (hp < 50) below += end - last;
    secs += end; low += below; if (r.won) wins++;
  }
  return { out: (100 * dmg) / secs / BASE, win: wins / N, low: low / secs };
}

const f = (x: number): string => x.toFixed(1);
for (const [label, foeHp, foeDps] of [['even (ref wins ~half)', 700, 3], ['hard (merc always falls)', 1e6, 3], ['easy (merc rarely below half)', 300, 3]] as const) {
  console.log(`\n== solo merc, ${label}: 3 foes, ${foeHp} HP total, ${foeDps} dmg/s`);
  const x = measure([[OTHER]], 0, foeHp, foeDps), ref = measure([[OTHER, REF]], 0, foeHp, foeDps), d = measure([[OTHER, DESP]], 0, foeHp, foeDps);
  const one = measure([[REF]], 0, foeHp, foeDps), dOne = measure([[DESP]], 0, foeHp, foeDps);
  console.log(`  ${OTHER} alone: ${f(x.out)}%/s (win ${f(100 * x.win)}%)`);
  console.log(`  + ${REF} (100): ${f(ref.out)}%/s (win ${f(100 * ref.win)}%, below half ${f(100 * ref.low)}% of the time)`);
  console.log(`  + ${DESP}: ${f(d.out)}%/s (win ${f(100 * d.win)}%, below half ${f(100 * d.low)}%)`);
  console.log(`  => two-ability merc: Desperate Attack worth ${f((100 * (d.out - x.out)) / (ref.out - x.out))}%/s`);
  console.log(`  one ability only: ref ${f(one.out)}, Desperate ${f(dOne.out)} => worth ${f((100 * dOne.out) / one.out)}%/s`);
}
console.log(`\n== two-merc squad, even foes (1400 HP, 6 dmg/s): Desperate merc in the back`);
{
  const ref = measure([[OTHER, REF], [OTHER, REF]], 1, 1400, 6), d = measure([[OTHER, REF], [OTHER, DESP]], 1, 1400, 6), x = measure([[OTHER, REF], [OTHER]], 1, 1400, 6);
  console.log(`  back merc: ref ${f(ref.out)}, Desperate ${f(d.out)}, without ${f(x.out)} (below half ${f(100 * d.low)}%) => worth ${f((100 * (d.out - x.out)) / (ref.out - x.out))}%/s`);
  const rf = measure([[OTHER, REF], [OTHER, REF]], 0, 1400, 6), df = measure([[OTHER, DESP], [OTHER, REF]], 0, 1400, 6), xf = measure([[OTHER], [OTHER, REF]], 0, 1400, 6);
  console.log(`  front merc: ref ${f(rf.out)}, Desperate ${f(df.out)}, without ${f(xf.out)} (below half ${f(100 * df.low)}%) => worth ${f((100 * (df.out - xf.out)) / (rf.out - xf.out))}%/s`);
}
