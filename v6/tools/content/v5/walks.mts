// Squads that v5's own code takes through a quest: what came out of each fight and check, and what it left of them. Quests' tests take ours the same way (V5WalksTests).
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx walks.mts > ../../../packages/simulation/Quests.Tests/v5-walks.json
// HP is in hundredths: what v5 rounds to whole numbers it rounds as finely as we do.
const eng = `${process.env.V5}/src/engine`;
const { newGame } = await import(`${eng}/index.ts`);
const { P } = await import(`${eng}/params.ts`);
const { newMerc, dealtStar } = await import(`${eng}/roster/index.ts`);
const { advanceRun } = await import(`${eng}/quest/run.ts`);
const { questMaxHp } = await import(`${eng}/fight/index.ts`);
const { dealLine, fightSlots } = await import(`${eng}/fight/foes.ts`);

const WALKS = 250, ONE = 100;
P.fight.wpHp *= ONE;
P.fight.wpDps *= ONE;

let seed = 20270104;
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n: number) => Math.floor(next() * n);
const pick = <T,>(all: readonly T[]): T => all[below(all.length)]!;
const HOLDS: Record<string, string> = { gate: 'gate', wound: 'wound', injure: 'hurt', healing: 'healing', strengthen: 'strength', weaken: 'weakness' };

// Mercs of the first level: what they can do stands in the numbers of each fight, and what matters here is what happens between them.
const s: any = newGame({ seed: 7 });
const card = s.quest.board[0];
const walks = Array.from({ length: WALKS }, () => {
  const difficulty = pick(['easy', 'medium', 'hard', 'nightmare']), level = 1, size = 1 + below(3);
  s.roster.mercs = Array.from({ length: size }, () => newMerc(s));
  for (const m of s.roster.mercs) { m.injuries = []; }
  const fights = difficulty === 'easy' ? 1 : 1 + below(3), slots = fightSlots(difficulty, fights, Array.from({ length: fights }, () => next() < 0.5));
  const nodes: any[] = [];
  for (let fight = 0; fight < fights; fight++) {
    const line = dealLine(s.rng, { difficulty, level, size, foeRoll: 0.3 + next() * 0.8, foeType: 'Bandits' }, 0, slots[fight], fights);
    nodes.push({ kind: 'fight', foes: line.length, line, gold: 10 + below(90), ...(fight === fights - 1 ? { boss: true } : {}) });
    for (let check = below(3); check > 0; check--) {
      const kind = pick(['prize', 'gate', 'wound', 'injure', 'healing', 'strengthen', 'weaken', 'injure', 'healing', 'strengthen', 'weaken']);
      nodes.push({ kind: 'check', place: 'a door', skill: next() < 0.65 ? pick(Object.keys(pick(s.roster.mercs as any[]).skills)) : 'Taming', ...(kind === 'prize' ? { prize: { kind: 'gold', amount: 50 + below(200) } } : { hazard: kind, h: (5 + below(20)) / 20 }) });
    }
  }
  nodes.push({ kind: 'treasure', gold: 10 + below(90), drops: [] });
  const quest = { ...structuredClone(card), difficulty, level, size, budget: 200 + below(4000), foeType: 'Bandits', mods: [], elite: undefined, weak: undefined, resist: undefined, foeNames: [], bossName: 'Boss', nodes, foeMult: undefined, foeExtra: undefined };
  const squad = s.roster.mercs.map((m: any) => m.id), most = () => s.roster.mercs.map((m: any) => questMaxHp(m)), start = most();
  s.quest.run = { quest, squad, at: 0, hp: Object.fromEntries(squad.map((id: string, at: number) => [id, start[at]])), banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, skillUse: {}, log: [], result: null, paid: null, checks: [] };
  const run = s.quest.run, rooms: any[] = [];
  while (!run.result) {
    const at = run.at, node = nodes[at], before = { ...run.hp }, mostBefore = most(), strength = run.buff ?? 1, ev: any[] = [];
    advanceRun(s, ev);
    const room: any = { kind: node.kind };
    if (node.kind === 'fight') {
      const facts = run.facts.find((one: any) => one.index === at), down = facts.down.map((one: any) => one.unit), rested = Object.fromEntries(ev.filter(one => one.t === 'heal' && one.text.includes('patches up')).map(one => [one.unit, one.amount]));
      Object.assign(room, { gold: node.gold, strength: Math.round(strength * 100000), outcome: facts.outcome, cameOut: squad.map((id: string) => down.includes(id) ? 0 : run.hp[id] - (rested[id] ?? 0)), down: squad.map((id: string) => down.includes(id)), most: most() });
      // v5 stands whoever fell up with one of its hit points, which here is a hundredth.
      squad.forEach((id: string, one: number) => { if (down.includes(id)) run.hp[id] = Math.min(room.most[one], run.hp[id] + ONE - 1); });
    } else if (node.kind === 'check') {
      const check = run.checks.at(-1);
      Object.assign(room, { hazard: node.prize ? null : HOLDS[node.hazard], h: Math.round((node.h ?? 0) * 100000), prize: node.prize?.amount ?? 0, isPassed: check.pass, most: mostBefore });
      if (node.hazard === 'injure' && !check.pass) squad.forEach((id: string) => { run.hp[id] = Math.max(Math.min(before[id]!, ONE), run.hp[id]); });
    } else room.gold = node.gold;
    rooms.push({ ...room, hp: squad.map((id: string) => run.hp[id]), banked: run.banked.gold });
  }
  return { difficulty, level, size, start, rooms, ended: run.result };
});
const stars = ['easy', 'medium', 'hard', 'nightmare'].flatMap(difficulty => [15, 60, 150, 400, 812, 1500, 4000, 9000, 20000].map(budget => ({ difficulty, budget, star: dealtStar({ budget, difficulty }) })));
console.log(`{"walks": [\n${walks.map(one => `  ${JSON.stringify(one)}`).join(',\n')}\n], "stars": ${JSON.stringify(stars)}}`);
