// 50-seed sweep: water yield week, Drink/Food leaves (by week 12 and 40), wood at 0 before week 8. Usage: sweep.ts <v5 root> <from> <to> <weeks>
const [root, from, to, weeksArg] = process.argv.slice(2);
const eng = await import(`${root}/src/engine/index.ts`);
const pol = await import(`${root}/src/cli/policy.ts`);
const weeks = Number(weeksArg);
for (let seed = Number(from); seed <= Number(to); seed++) {
  let s = eng.newGame({ seed }), guard = 0, waterBy: number | null = null, woodZero: number | null = null, woodLow: number | null = null, lastWeek = 0, t12 = 0, h12 = 0;
  const t0 = Date.now();
  while (s.week <= weeks && guard++ < 200000) {
    if (s.week !== lastWeek) {
      lastWeek = s.week;
      if (woodZero == null && s.week <= 8 && (s.stock.wood ?? 0) < 0.05) woodZero = s.week;
      if (woodLow == null && waterBy == null && s.week <= 8 && (s.stock.wood ?? 0) < 1) woodLow = s.week;
      if (s.week === 13) { t12 = s.roster.fallen.filter((f: any) => f.cause === 'thirst').length; h12 = s.roster.fallen.filter((f: any) => f.cause === 'hunger').length; }
    }
    s = eng.step(s, pol.autoPick(s, eng.choices(s))!.cmd).state;
    if (waterBy == null && s.base.buildings['Work Yard']?.nodes['yield:water']) waterBy = s.week;
  }
  const t = s.roster.fallen.filter((f: any) => f.cause === 'thirst').length, h = s.roster.fallen.filter((f: any) => f.cause === 'hunger').length;
  console.log(JSON.stringify({ seed, waterBy, woodZero, woodLow, thirst12: t12, hunger12: h12, thirst: t, hunger: h, week: s.week, gold: Math.round(s.gold), mercs: s.roster.mercs.length, secs: (Date.now() - t0) / 1000 }));
}
