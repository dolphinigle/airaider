// Fights as v5 plays them, thrown at random from a fixed seed. Fight's tests must come to the same (V5FightsTests).
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx fights.mts > ../../../packages/simulation/Fight.Tests/v5-fights.json
// HP and hits are in hundredths, times in milliseconds: what v5 rounds to whole numbers it rounds as finely as we do.
const eng = `${process.env.V5}/src/engine`;
const { runFight } = await import(`${eng}/fight/sim.ts`);
const { modFits } = await import(`${eng}/fight/abilities.ts`);
const { P } = await import(`${eng}/params.ts`);
const data = await import(`${eng}/data/index.ts`);
const { FOE_ABILITIES, BATTLE_ITEMS } = data;
const { readFileSync } = await import('node:fs');
const FOES = JSON.parse(readFileSync(`${eng}/data/foes.json`, 'utf8'));
const KINDS = JSON.parse(readFileSync('../../../content/fight/enemy-kinds.json', 'utf8'));

const FIGHTS = 600;
// v6's own: an improvised attack is worth two thirds (D-1103 point 3334).
P.fight.improvised = 2 / 3;

let seed = 20270102;
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n: number) => Math.floor(next() * n);
const between = (lo: number, hi: number) => lo + below(hi - lo + 1);
const chance = (x: number) => next() < x;
const pick = <T,>(all: readonly T[]): T => all[below(all.length)]!;
const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const damage = (type: string) => ({ chaos: 'dark', storm: 'lightning' })[key(type)] ?? key(type);
const itemKey = (id: string) => key(BATTLE_ITEMS.find((one: any) => one.id === id).name.replace(/^Coating: (.*)$/, '$1 coating'));
const move = (id: string) => key(FOE_ABILITIES[id].name);
const DAMAGE: string[] = [...data.DAMAGE_TYPES];
const typeOf = (name: string | undefined) => (name ? DAMAGE.find(one => damage(one) === name) : null);

const COUNTER = ['Ambush', 'Ethereal', 'Fire-touched', 'Frost-touched', 'Storm-touched', 'Hex-skinned', 'Iron-skinned', 'Radiant-skinned', 'Mirrored', 'Thorns', 'Regenerating', 'Vampiric'];
const ELITE = ['Undying', 'Ironclad', 'Frenzied', 'Herculean'];
// The mods whose work isn't already in the hit, the cooldown or the chance of a critical hit.
const OF_OURS = ['Guarded', 'Leeching', 'Poisonous', 'Stunning', 'Weakening', 'Strengthening', 'Berserking', 'Executioner', 'Slow Start', 'Lumbering'];
const OF_FOES = ['Guarded', 'Leeching', 'Poisonous'];
const ALONE = ['draught', 'salts'];
const OLD_NAME: Record<string, string> = { Witch: 'Witch / Shaman' };

// Foes' first acts are given: dice whose next throw is what we want.
const thrown = (first: number[]) => {
  const all = [0.5, ...first];
  let at = 0;
  return new Proxy([0, 0, 0, 0], {
    get: (of: any, name) => name === Symbol.iterator ? function* () { yield Math.round(all[at++]! * 4294967296) >>> 0; yield 0; yield 0; yield 0; } : of[name],
    set: () => true,
  });
};

const cases = Array.from({ length: FIGHTS }, () => {
  const kind = pick(KINDS) as any, difficulty = pick(['easy', 'medium', 'hard', 'nightmare']), level = between(1, 21);
  const counter = chance(0.75) ? pick(COUNTER) : null, elite = chance(0.4) ? pick(ELITE) : null;
  const answers = BATTLE_ITEMS.filter((one: any) => one.mod && one.mod === counter && chance(0.5)), soft = elite && chance(0.5) ? BATTLE_ITEMS.find((one: any) => one.elite === elite) : null;
  const items = [...answers, ...(soft ? [soft] : [])];
  // Short fights and long ones, some past the moment when foes hit harder, a few without an end.
  const power = 1 + level * 0.5;
  const hits = 0.08 + next() * 0.7, lasts = 0.4 + next() * 3;

  const mercs = Array.from({ length: between(1, 4) }, (_, number) => {
    const cls = pick(['Melee', 'Ranged', 'Magic', 'Spirit']), ability = pick(FOES.mercPools[cls]) as string;
    const improvised = chance(0.15), cd = 60 * between(15, 70), maxHp = between(3000, 9000) * power | 0;
    const mods = improvised ? [] : OF_OURS.filter(mod => chance(0.2) && modFits(mod, ability));
    return {
      id: `m${number}`, name: `m${number}`, maxHp, hp: chance(0.1) ? 0 : chance(0.3) ? between(maxHp >> 2, maxHp) : maxHp, cls, ability, moveName: '', improvised, skill: cls, level,
      dps: between(300, 700) * power | 0, hit: between(400, 1000) * power * cd / 1000 | 0, cooldown: cd / 1000, type: pick(DAMAGE), mods: mods.map(mod => ({ mod })), crit: chance(0.1) ? 1 : 0,
      item: items[number]?.id ?? (chance(0.4) ? pick(ALONE) : undefined), spent: chance(0.1),
    };
  });
  const carried = mercs.map(one => one.item);
  const foes = Array.from({ length: between(1, 3) }, (_, number) => {
    const arch = pick(FOES.archetypes) as any, ability = pick(arch.pool) as string, timer = 540 * between(2, 7), maxHp = between(4000, 14000) * power * lasts * mercs.length / 2 | 0;
    const mods = OF_FOES.filter(mod => chance(0.2) && modFits(mod, ability));
    return { id: `f${number}`, name: `f${number}`, hp: maxHp, maxHp, hit: between(300, 900) * hits * power * timer / 1000 | 0, timer: timer / 1000, boss: number === 0 && chance(0.2), arch: arch.name, ability, mods,
      taken: chance(0.2) ? 0.5 : 1, poison: chance(0.2) ? 1.1 : 0 };
  });
  const faster = elite === 'Frenzied' ? (soft && carried.includes(soft.id) ? 1.35 : 2) : 1;
  const first = foes.map(one => between(1, Math.floor(one.timer * 1000 / faster * 2 / 3)));

  const input = {
    level, mercs, foes, mods: counter ? [counter] : [], difficulty, weak: typeOf(kind.weakTo), resist: typeOf(kind.resists),
    pack: Object.fromEntries(mercs.filter(one => one.item).map(one => [one.id, one.item])), ...(elite ? { elite, soft: !!soft && carried.includes(soft.id) } : {}),
  };
  if ((kind.weakTo && !input.weak) || (kind.resists && !input.resist)) throw new Error(`no ${kind.weakTo} or ${kind.resists} in v5`);
  const result = runFight(input as any, thrown(foes.map((one, at) => 1 - first[at]! / (one.timer * 1000 / faster * P.fight.opening))) as any, { quiet: true });
  return {
    kind: kind.key, difficulty, level, mods: [counter, elite].filter(Boolean).map(one => key(one!)),
    squad: mercs.map(one => ({
      class: key(one.cls), hp: one.hp, maxHp: one.maxHp, hit: one.hit, damage: one.dps, cooldown: Math.round(one.cooldown * 1000), move: move(one.ability), mods: one.mods.map(x => key(x.mod)), element: damage(one.type),
      isImprovised: one.improvised, isCritical: one.crit === 1, item: one.item ? itemKey(one.item) : null, isItemSpent: one.spent,
    })),
    foes: foes.map((one, at) => ({ class: key(OLD_NAME[one.arch] ?? one.arch), isBoss: one.boss, move: move(one.ability), mods: one.mods.map(key), hp: one.hp, hit: one.hit, cooldown: Math.round(one.timer * 1000), first: first[at], takes: one.taken * 100000, poison: Math.round(one.poison * 100000) })),
    ended: result.outcome, at: Math.round(result.seconds * 1000),
    cameOut: result.mercs.map((one: any) => ({ hp: one.hp, dealt: one.dealt, taken: one.taken, healed: one.healed })),
  };
});
console.log(`[\n${cases.map(one => `  ${JSON.stringify(one)}`).join(',\n')}\n]`);
