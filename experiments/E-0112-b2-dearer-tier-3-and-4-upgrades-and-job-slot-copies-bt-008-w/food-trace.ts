import { FOOD_GOODS, choices, newGame, step, isHalt, loanedOut } from '/home/irvan/airaider-night/v5/src/engine/index';
import { autoPick } from '/home/irvan/airaider-night/v5/src/cli/policy';
let s = newGame({ seed: Number(process.argv[2] ?? 3) });
const until = Number(process.argv[3] ?? 70), from = Number(process.argv[4] ?? 55);
let lastH = 0;
while (s.history.length < until) {
  const c = autoPick(s, choices(s))!;
  if (c.cmd.t === 'offer' && s.week >= from) console.log('  offer', JSON.stringify(c.cmd));
  const rr = step(s, c.cmd); if (s.week >= from) for (const e of rr.events) if (e.t === 'shortage') console.log('  short', s.week, (e as any).text); if (c.cmd.t === 'access' && s.week >= from) console.log('  access', JSON.stringify(c.cmd)); s = rr.state;
  if (s.history.length > lastH) {
    lastH = s.history.length;
    if (s.week < from) continue;
    const food = Object.entries(s.stock).filter(([g]) => FOOD_GOODS.has(g)).map(([g, n]) => `${g}:${Math.round(n * 10) / 10}`).join(' ');
    const mh = s.base.buildings['Mess Hall']?.jobs.map(j => j.workers.length).join('/');
    const farm = ['Farm', 'Pasture', "Hunter's Lodge", 'Kitchen'].map(b => `${b}:${s.base.buildings[b]?.jobs.map(j => j.workers.length).join('/') ?? '-'}`).join(' ');
    const hung = s.roster.mercs.filter(m => (m.hunger ?? 0) > 0).length;
    console.log(`wk ${s.history.at(-1)!.week} halt ${isHalt(s, s.history.at(-1)!.week)} mercs ${s.roster.mercs.length} hungry ${hung} gold ${s.gold} MH ${mh} ${farm} | ${food} | fallen ${s.roster.fallen.filter(f => f.cause === 'hunger').length} loaned ${(s.contracts?.offers ?? []).filter(o => o.kind === 'loan' && o.status === 'accepted').length}`);
  }
}
