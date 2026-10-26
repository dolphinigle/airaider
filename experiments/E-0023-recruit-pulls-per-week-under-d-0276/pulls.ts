import { newGame, step, choices } from '/home/irvan/airaider/v4/src/engine/index.ts';
import { campaignPick, newMem } from '/home/irvan/airaider/v4/src/cli/policy.ts';
const W = Number(process.env.W ?? 30);
const bands: Record<string, { inc: number; spend: number; pulls: number; got: number; buys: number; w: number; price: number }> = {};
for (const seed of [11, 22, 33, 44, 55, 66]) {
  let s = newGame({ seed, mode: 'campaign' } as any); const mem = newMem(); let n = 0;
  while (s.campaign!.week <= W && n++ < 80000) {
    const c = campaignPick(s, choices(s), mem); if (!c) break;
    const wk = s.campaign!.week, b = wk <= 5 ? '01-05' : wk <= 10 ? '06-10' : wk <= 20 ? '11-20' : '21-30';
    const B = (bands[b] ??= { inc: 0, spend: 0, pulls: 0, got: 0, buys: 0, w: 0, price: 0 });
    const g = s.campaign!.gold, tk = s.campaign!.tickets.filter((t: any) => t.kind === 'recruit').length;
    const isPull = c.cmd.t === 'pull' && s.campaign!.tickets[(c.cmd as any).ticket]?.kind === 'recruit';
    const isBuy = c.cmd.t === 'buy' && s.campaign!.stock[(c.cmd as any).item]?.ticket?.kind === 'recruit';
    s = step(s, c.cmd).state;
    const d = s.campaign!.gold - g; if (d > 0) B.inc += d; else B.spend -= d;
    if (isPull) B.pulls++; if (isBuy) B.buys++;
    const tk2 = s.campaign!.tickets.filter((t: any) => t.kind === 'recruit').length;
    if (!isPull && !isBuy && tk2 > tk) B.got += tk2 - tk;
    if (s.campaign!.week !== wk) { B.w++; B.price += (s.campaign!.stock[0] as any)?.price ?? 0; }
  }
}
for (const [b, x] of Object.entries(bands).sort()) console.log(b, `per week: income ${(x.inc / x.w).toFixed(0)} spend ${(x.spend / x.w).toFixed(0)} recruit tickets earned ${(x.got / x.w).toFixed(2)} bought ${(x.buys / x.w).toFixed(2)} pulls ${(x.pulls / x.w).toFixed(2)} 1★ price ${(x.price / x.w).toFixed(1)} = ${Math.round(x.price / x.inc * 100)}% of income`);
