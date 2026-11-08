// Seeds 1 to 50 to week 16: the Mess Hall, Market and Farm build weeks and dismissals (D-0471 side effects). Usage: mh.mts <v5 root>
const [root] = process.argv.slice(2);
const eng = await import(`${root}/src/engine/index.ts`);
const pol = await import(`${root}/src/cli/policy.ts`);
const out: any[] = [];
for (let seed = 1; seed <= 50; seed++) {
  let s = eng.newGame({ seed }), g = 0; const wk: Record<string, number> = {};
  while (s.week <= 16 && g++ < 20000) { s = eng.step(s, pol.autoPick(s, eng.choices(s))!.cmd).state; for (const b of ['Mess Hall', 'Market', 'Farm']) if (wk[b] == null && s.base.buildings[b]) wk[b] = s.week; }
  out.push([seed, wk['Mess Hall'] ?? 99, wk.Market ?? 99, wk.Farm ?? 99, s.roster.fallen.filter((f: any) => f.cause === 'dismissed').length]);
}
const med = (a: number[]) => { const x = [...a].sort((p, q) => p - q); return (x[24] + x[25]) / 2; };
console.log('MessHall median', med(out.map(r => r[1])), 'after wk8', out.filter(r => r[1] > 8).map(r => r[0] + ':' + r[1]).join(' '));
console.log('Market median', med(out.map(r => r[2])), 'by wk16', out.filter(r => r[2] <= 16).length, ' Farm median', med(out.map(r => r[3])), 'dismissed by16', out.reduce((a, r) => a + r[4], 0));
