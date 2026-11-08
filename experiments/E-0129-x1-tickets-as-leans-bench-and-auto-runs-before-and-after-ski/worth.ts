import { newGame, P, unitWorth, unitStar } from '/home/irvan/airaider-night/v5/src/engine/index';
import { newMerc } from '/home/irvan/airaider-night/v5/src/engine/roster';
const s = newGame({ seed: 11 });
const N = 4000; let w = 0, raw = 0, st3 = 0, st4 = 0, st5 = 0;
const save = P.tickets.skillWorth;
for (let i = 0; i < N; i++) { const m = newMerc(s, { captive: true }); P.tickets.skillWorth = 1; raw += unitWorth(m) - 1; P.tickets.skillWorth = save; w += unitWorth(m); const u = unitStar(m); if (u >= 3) st3++; if (u >= 4) st4++; if (u >= 5) st5++; }
// old: R(climb(1)) / R(1), the ladder from 1★
const stops = P.roster.ladderStop; let reach = 1, st = 1, old = 0;
while (true) { const stop = stops.find(([x]) => x === st)?.[1] ?? 1; old += reach * stop * Math.pow(1.6, (st - 1) * 2); reach *= 1 - stop; if (st >= 5 || reach < 1e-9) break; st += 0.5; }
console.log({ meanRawSum: raw / N, meanWorth: w / N, oldMean: old, neededWeight: (old - 1) / (raw / N), share3: st3 / N, share4: st4 / N, share5: st5 / N });
