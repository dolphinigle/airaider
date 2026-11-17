// E-0367: plays the auto-player (AI off, default habits) on seeds 1-3 for 120 weeks on a v5 tree and prints, per seed: the week squad 3
// opened, the week the Wanted notice / Squads of three were bought, the Inn recruits made while a skill was named (how many held it,
// its mean star counting a miss as 1★), rungs and gold at weeks 60 and 120, quests won / run. Rerun:
//   npx tsx play.mts <v5 root> [seeds] [weeks] > raw/<name>.txt      (from inside v5's node_modules reach: run with cwd = the v5 root)
const root = process.argv[2]!, seeds = Number(process.argv[3] ?? 3), weeks = Number(process.argv[4] ?? 120);
const E = await import(`${root}/src/engine/index.ts`);
const { autoPick } = await import(`${root}/src/cli/policy.ts`);
const { rungsPaid } = await import(`${root}/src/engine/base/ladder.ts`);
type S = any;
const rows: string[] = [];
for (let seed = 1; seed <= seeds; seed++) {
  let s: S = E.newGame({ seed });
  const seen = new Map<string, string | null>(), got: { k: string; star: number }[] = [];
  let sq3: number | null = null, guard = 0, lastWeek = -1;
  const at: Record<number, { r: number; g: number }> = {};
  const bought: Record<string, number> = {};
  while (s.history.length < weeks) {
    const c = autoPick(s, E.choices(s));
    if (!c) { rows.push(`seed ${seed}: stuck at week ${s.week}`); break; }
    if (s.week !== lastWeek) { lastWeek = s.week; guard = 0; }
    if (++guard > 800) { rows.push(`seed ${seed}: week ${s.week} did not end`); break; }
    s = E.step(s, c.cmd).state;
    if (sq3 == null && E.squadSize(s) >= 3) sq3 = s.week;
    for (const [b, id] of [['Inn', 'special:Wanted notice'], ['War Room', 'special:Squads of three']]) if (!bought[id] && (s.base.buildings[b]?.nodes[id] ?? 0) > 0) bought[id] = s.week;
    for (const t of [...(s.prep?.tickets ?? []), ...s.roster.tickets]) if (t.from === 'inn' && !seen.has(t.id)) seen.set(t.id, E.innSeek(s));
    for (const [id, k] of seen) if (k && s.roster.hidden?.[id]) { got.push({ k, star: s.roster.hidden[id].skills[k]?.star ?? 1 }); seen.set(id, null); }
    const h = s.history.length;
    if ((h === 60 || h === 120) && !at[h]) at[h] = { r: rungsPaid(s), g: s.gold };
  }
  const q = s.history.filter((w: S) => w.quest), won = q.filter((w: S) => w.quest.outcome === 'won').length;
  const has = got.filter(x => x.star > 1).length, mean = got.length ? got.reduce((a, x) => a + x.star, 0) / got.length : NaN;
  const meanHas = has ? got.filter(x => x.star > 1).reduce((a, x) => a + x.star, 0) / has : NaN;
  rows.push([`seed ${seed}`, `squad3 wk ${sq3 ?? '-'}`, `notice wk ${bought['special:Wanted notice'] ?? '-'}`, `Squads-of-three wk ${bought['special:Squads of three'] ?? '-'}`,
    `named-skill recruits ${got.length}, held ${has} (${got.length ? Math.round((100 * has) / got.length) : 0}%), mean star ${mean.toFixed(2)} (when held ${meanHas.toFixed(2)})`,
    `rungs 60/120 ${at[60]?.r ?? '-'}/${at[120]?.r ?? '-'}`, `gold 60/120 ${at[60]?.g ?? '-'}/${at[120]?.g ?? '-'}`, `quests won ${won}/${q.length}`].join(' | '));
  console.log(rows.at(-1));
}
