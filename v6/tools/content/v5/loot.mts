// What v5's own loot brings over many pulls, for Finds' tests (V5LootTests): how often each thing comes first, and what of the budget is gold.
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx loot.mts > ../../../packages/simulation/Finds.Tests/v5-loot.json
const eng = `${process.env.V5}/src/engine`;
const { loot, lootTicketOdds, difficultyOdds, goldChance, bestOfOdds } = await import(`${eng}/loot/index.ts`).then(async m => ({ ...m, ...(await import(`${eng}/roster/index.ts`)) }));

const PULLS = 40000;
const FORM: Record<string, string> = { 'raise:specific': 'raise-skill', 'raise:generic': 'raise-any-skill', 'raise:best': 'raise-main-skill', 'raise:volatile': 'risky-star', 'addSkill:craft': 'add-craft-skill', 'addSkill:martial': 'add-fighting-skill',
  'addSkill:volatile': 'risky-new-skill', 'skillXp:random': 'book-of-random-skill', 'skillXp:generic': 'book-of-any-skill', attrTrade: 'attribute-trade', heal: 'healing-potion', rerollAttack: 'new-attack', annul: 'forget-skill', reroll: 'reroll-orb', exalt: 'exalt-orb' };
const nameOf = (drop: any): string => drop.kind === 'goods' ? 'goods' : drop.kind === 'ticket' ? drop.ticket.kind : drop.kind === 'box' ? 'chest' : FORM[drop.item.form ? `${drop.item.kind}:${drop.item.form}` : drop.item.kind]!;

// Only what loot asks of a game: its dice, the number of the last thing, what stands.
const game = (seed: number, buildings: string[]) => ({ seed, week: 9, rng: [seed, 7, 11, 13], nextId: 1, ids: {}, base: { buildings: Object.fromEntries(buildings.map(one => [one, { tier: 1, nodes: {} }])), stock: {} }, stock: {}, roster: { tickets: [], relics: [] } }) as any;

const cases = [['easy', 1, 12, []], ['easy', 9, 90, ['Prison', 'Reliquary']], ['medium', 6, 120, ['Prison']], ['medium', 12, 400, ['Prison', 'Reliquary']], ['hard', 14, 700, ['Prison', 'Reliquary']], ['nightmare', 20, 2500, ['Prison', 'Reliquary']], ['nightmare', 20, 60, ['Prison', 'Reliquary']]] as const;
const wishes = [{}, { lean: ['recruit'], leanMult: 4 }, { off: ['relic'] }];
const out = cases.flatMap(([difficulty, level, budget, stands], at) => wishes.map((wish, w) => {
  const s = game(1000 * at + w + 1, [...stands]), first: Record<string, number> = {}, second: Record<string, number> = {};
  let gold = 0, chestGold = 0, chests = 0;
  for (let i = 0; i < PULLS; i++) {
    const got = loot(s, budget, { odds: difficultyOdds(difficulty), gold: goldChance(difficulty), level, from: 'quest', difficulty, ...wish } as any);
    const [a, b] = got.drops.map(nameOf);
    first[a ?? 'gold'] = (first[a ?? 'gold'] ?? 0) + 1;
    if (a) second[b ?? 'none'] = (second[b ?? 'none'] ?? 0) + 1;
    gold += got.gold;
    for (const drop of got.drops as any[]) if (drop.kind === 'box') { chests++; chestGold += drop.box.gold / drop.box.worth; }
  }
  return { difficulty, level, budget, stands: stands.map(one => one.toLowerCase()), wanted: (wish as any).lean ?? [], unwanted: (wish as any).off ?? [], pulls: PULLS, first, second, gold: Math.round(100 * gold / PULLS) / 100, chests, chestGold: chests ? Math.round(1000 * chestGold / chests) / 1000 : 0 };
}));
const people = ['easy', 'medium', 'hard', 'nightmare'].flatMap(difficulty => [1, 7, 10, 21].map(level => ({ difficulty, level, chances: lootTicketOdds(difficulty, level).map(([star, chance]: [number, number]) => [star, Math.round(chance * 100000)]) })));
console.log(JSON.stringify({ pulls: out, people }).replaceAll('{"difficulty"', '\n{"difficulty"'));
