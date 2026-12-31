// Foes as v5 makes them, thrown at random from a fixed seed: who came, and how strong they are. Fight's tests must come to the same (V5FoesTests).
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx foes.mts > ../../../packages/simulation/Fight.Tests/v5-foes.json
// HP and hits are in hundredths, times in milliseconds: what v5 rounds to whole numbers it rounds as finely as we do.
const eng = `${process.env.V5}/src/engine`;
const { dealLine, fightSlots } = await import(`${eng}/fight/foes.ts`);
const { P } = await import(`${eng}/params.ts`);
const { ENEMY_TYPE, FOE_ABILITIES } = await import(`${eng}/data/index.ts`);

const FIGHTS = 600;
P.fight.wpDps *= 100;
P.fight.wpHp *= 100;

let seed = 20270103;
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n: number) => Math.floor(next() * n);
const pick = <T,>(all: readonly T[]): T => all[below(all.length)]!;
const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const OLD_NAME: Record<string, string> = { Witch: 'Witch / Shaman' };

// Dice that remember what they threw, and throw only what a share of ours can be: a roll of 0.9 to 1.1 is then a whole number of hundred-thousandths.
const remembering = (thrown: number[]) => new Proxy([0, 0, 0, 0], {
  get: (of: any, name) => name === Symbol.iterator ? function* () { const one = below(20000); thrown.push(one); yield Math.ceil(one / 20000 * 4294967296) >>> 0; yield 0; yield 0; yield 0; } : of[name],
  set: () => true,
});

const cases = Array.from({ length: FIGHTS }, () => {
  const difficulty = pick(['easy', 'medium', 'hard', 'nightmare']), level = 1 + below(24), size = 1 + below(3), worth = 95000 + below(10001);
  const fights = difficulty === 'easy' ? 1 : 1 + below(3), elites = Array.from({ length: fights }, () => next() < 0.5), number = 1 + below(fights), slot = fightSlots(difficulty, fights, elites)[number - 1];
  const thrown: number[] = [], foes = dealLine(remembering(thrown) as any, { difficulty, level, size, foeRoll: worth / 100000, foeType: pick(Object.keys(ENEMY_TYPE)) } as any, 0, slot, fights) as any[];
  // Which throw was a foe's own chance: how many each of them takes is known. The leader is dealt first.
  const inOrder = [...foes].sort((a, b) => Number(b.ver !== 'normal') - Number(a.ver !== 'normal'));
  let at = 1;
  const chances = new Map(inOrder.map(foe => {
    at += 1 + 2 + foe.mods.length + (foe.ver === 'elite' && difficulty !== 'easy' ? 1 : 0) + (foe.ver === 'boss' ? P.foes.starred[difficulty].n - 1 : 0) + foe.starred.length;
    return [foe, 90000 + thrown[at++]!];
  }));
  const easier = difficulty === 'easy' ? 80000 + thrown[at++]! : 100000;
  if (at !== thrown.length) throw new Error(`${thrown.length} throws, ${at} counted`);
  return {
    difficulty, level, squad: size, number, fights, worth, easier,
    foes: foes.map(foe => ({
      class: key(OLD_NAME[foe.arch] ?? foe.arch), rank: foe.ver, move: key(FOE_ABILITIES[foe.ability].name), mods: foe.mods.map(key), starred: foe.starred.map((one: any) => ({ mod: key(one.mod), halfStars: one.star * 2 })), chance: chances.get(foe),
      hp: foe.hp, hit: foe.hit, cooldown: Math.round(foe.timer * 1000), takes: Math.round((foe.taken ?? 1) * 100000), poison: Math.round((foe.poison ?? 0) * 100000),
    })),
  };
});
console.log(`[\n${cases.map(one => `  ${JSON.stringify(one)}`).join(',\n')}\n]`);
