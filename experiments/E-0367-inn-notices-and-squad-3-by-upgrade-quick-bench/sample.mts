// E-0367: the Inn's recruit with a named skill, sampled straight from the engine (no auto-player): an Inn at output 3 / 5 / 7, the
// Wanted notice naming Cooking (1½★ minimum) or Doctor (2★); n recruits on one rng stream. Prints the share holding the skill, its
// mean star (a miss as 1★), its mean star when held, and the recruit's best work-skill star. Rerun: npx tsx sample.mts <v5 root> [n]
const root = process.argv[2]!, n = Number(process.argv[3] ?? 2000);
const E = await import(`${root}/src/engine/index.ts`);
const { makeBuilding } = await import(`${root}/src/engine/base/index.ts`);
const R = await import(`${root}/src/engine/roster/index.ts`);
const work = new Set<string>(E.WORK_SKILLS ?? (await import(`${root}/src/engine/data/index.ts`)).WORK_SKILLS);
for (const out of [3, 5, 7]) for (const k of ['Cooking', 'Doctor', null]) {
  const s = E.newGame({ seed: 7 });
  s.base.buildings.Inn = makeBuilding('Inn', 4); s.base.output.Inn = out;
  s.base.buildings.Inn.nodes[R.INN_SEEK_NODE] = 1;
  if (k) s.base.buildings.Inn.seek = k;
  let held = 0, sum = 0, sumHeld = 0, best = 0;
  for (let i = 0; i < n; i++) {
    const m = R.newMerc(s, { leans: R.innTicket(s).leans });
    const st = k ? m.skills[k]?.star ?? 1 : 1;
    if (st > 1) { held++; sumHeld += st; }
    sum += st;
    best += Math.max(1, ...Object.entries(m.skills).filter(([x]) => work.has(x)).map(([, v]: any) => v.star));
  }
  console.log(`output ${out} · ${k ?? '(none named)'}: held ${(100 * held / n).toFixed(1)}% · mean ${(sum / n).toFixed(2)} · when held ${held ? (sumHeld / held).toFixed(2) : '-'} · best work star ${(best / n).toFixed(2)}`);
}
