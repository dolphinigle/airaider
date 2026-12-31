// Companies of 24 mercs whom v5's own code lets meet, love and part for 120 weeks. Relations' tests put the same people together (V5PeopleTests).
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx people.mts > ../../../packages/simulation/Relations.Tests/v5-people.json
const eng = `${process.env.V5}/src/engine`;
const { newGame } = await import(`${eng}/index.ts`);
const { P } = await import(`${eng}/params.ts`);
const { newMerc } = await import(`${eng}/roster/index.ts`);
const { relationsWeek, isCouple } = await import(`${eng}/relations/index.ts`);

const COMPANIES = 40, RUNS = 8, PEOPLE = 24, WORKING = 12, EACH = 3, LOOKED_AT = [12, 24, 60, 120];
P.relations.romance.fromRank = 1; // Love begins between friends now: D-1103 point 4001.
const FOR_A_WOMAN: Record<string, string> = { Beautiful: 'Handsome', 'Very Beautiful': 'Very Handsome' };
// Backgrounds that v6 calls something else, or has no more.
const RENAMED: Record<string, string> = { bandit: 'outlaw', wanderer: 'traveler', thug: 'fighter' };
const key = (name: string) => (FOR_A_WOMAN[name] ?? name).toLowerCase().replace(/[^a-z0-9]+/g, '-');

const nobodyKnowsAnybody = () => ({ pairs: {}, kin: {}, kinNext: 1, brokeUp: {}, week: [], notices: [] });

const seen = LOOKED_AT.map(week => ({ week, friends: 0, rivals: 0, couples: 0, engaged: 0, former: 0, met: 0 }));
const companies = Array.from({ length: COMPANIES }, (_, number) => {
  const s: any = newGame({ seed: 1000 + number });
  s.roster.mercs = [];
  for (let one = 0; one < PEOPLE; one++) s.roster.mercs.push(newMerc(s));
  s.relations = nobodyKnowsAnybody();
  // The first twelve work, always the same three together; the others do nothing.
  const names = Object.keys(s.base.buildings), blank = structuredClone(s.base.buildings[names[0]!]);
  s.base.buildings = Object.fromEntries(['Farm', 'Kitchen', 'Smithy', 'Tavern'].map((name, at) => [name,
    { ...blank, name, jobs: [{ ...blank.jobs[0], workers: s.roster.mercs.slice(at * EACH, at * EACH + EACH).map((m: any) => m.id) }] }]));
  const people = s.roster.mercs.map((m: any) => {
    const of = (kind: string) => m.traits.filter((t: any) => t.kind === kind).map((t: any) => key(t.name));
    return { gender: of('gender')[0], people: of('race')[0], background: RENAMED[of('background')[0]] ?? of('background')[0], traits: [...of('personality'), ...of('body'), key(m.orientation)] };
  });
  // One run is luck: after 24 weeks it gave 54 couples, where eight give 46. So all meet anew with other dice, and the mean counts.
  for (let run = 0; run < RUNS; run++) {
    s.seed = 1000 + number + run * COMPANIES;
    s.relations = nobodyKnowsAnybody();
    live(s);
  }
  return people;
});

function live(s: any): void {
  for (let week = 1; week <= LOOKED_AT.at(-1)!; week++) {
    s.week = week;
    relationsWeek(s, [], []);
    const at = seen.find(one => one.week === week);
    if (!at) continue;
    for (const p of Object.values(s.relations.pairs) as any[]) {
      if (isCouple(p)) at.couples++;
      else if (p.status > 0) at.friends++;
      else if (p.status < 0) at.rivals++;
      if (p.romance === 'engaged' || p.romance === 'married') at.engaged++;
      if (p.romance === 'exLovers' || p.romance === 'exSpouses') at.former++;
      at.met += p.ops.length;
    }
  }
}
for (const at of seen) for (const count of ['friends', 'rivals', 'couples', 'engaged', 'former', 'met'] as const) at[count] = Math.round(at[count] / RUNS);
const lines = (all: unknown[]) => all.map(one => `  ${JSON.stringify(one)}`).join(',\n');
process.stdout.write(`{\n"working": ${WORKING}, "each": ${EACH},\n"seen": [\n${lines(seen)}\n],\n"companies": [\n${lines(companies)}\n]\n}\n`);
