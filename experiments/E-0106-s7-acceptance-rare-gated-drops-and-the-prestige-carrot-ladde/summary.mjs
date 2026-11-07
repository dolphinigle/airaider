// E-0106: summarize the S7 acceptance auto-runs (run.sh): node summary.mjs <OUT dir>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
for (const seed of [1, 2, 3, 4]) {
  const log = readFileSync(join(dir, `seed${seed}.log`), 'utf8').split('\n');
  const s = JSON.parse(readFileSync(join(dir, `seed${seed}.json`), 'utf8'));
  let week = 1, smithy = null, yard = null, firstMat = null;
  const c = { stuck: 0, err: 0, matDrop: 0, matPrize: 0, matBought: 0, matIdent: 0, capMetAfter: 0, capMetBefore: 0, capBought: 0, relicPrize: 0, recruitPrize: 0, captivePrize: 0, rareDrop: 0, rareReveal: 0, prizes: 0 };
  for (const l of log) {
    const w = /^=== week (\d+)/.exec(l); if (w) { week = Number(w[1]) + 1; continue; }
    if (/STUCK/.test(l)) c.stuck++;
    if (/^! /.test(l) && !/STUCK/.test(l)) c.err++;
    if (/^Built Smithy/.test(l) && smithy == null) smithy = week;
    if (/^Built Captives' Yard/.test(l) && yard == null) yard = week;
    if (/\*\*\* A RARE FIND: A MATERIAL UNKNOWN!/.test(l)) { c.matDrop++; firstMat ??= week; }
    if (/\*\*\* A PRESTIGE PRIZE: A .* MATERIAL UNKNOWN!/.test(l)) { c.matPrize++; firstMat ??= week; }
    if (/^Bought (premium )?Unidentified material/.test(l)) { c.matBought++; firstMat ??= week; }
    if (/^\*\*\* A [\d½]+★ MATERIAL!/.test(l)) c.matIdent++;
    if (/^Met Stranger \(captive\)/.test(l)) { if (yard != null) c.capMetAfter++; else c.capMetBefore++; }
    if (/^Bought (premium )?Stranger \(captive\)/.test(l)) c.capBought++;
    if (/\*\*\* A PRESTIGE PRIZE: A .* RELIC!/.test(l)) c.relicPrize++;
    if (/\*\*\* A PRESTIGE PRIZE: A .* RECRUIT UNKNOWN!/.test(l)) c.recruitPrize++;
    if (/\*\*\* A PRESTIGE PRIZE: A .* CAPTIVE UNKNOWN!/.test(l)) c.captivePrize++;
    if (/\*\*\* A RARE FIND:/.test(l)) c.rareDrop++;
    if (/^\*\*\* A [\d½]+★ /.test(l)) c.rareReveal++;
    if (/\*\*\* A PRESTIGE PRIZE/.test(l)) c.prizes++;
  }
  const h = s.history.at(-1);
  console.log(`seed ${seed}: week ${s.week} (${s.history.length} weeks) · STUCK ${c.stuck} · errors ${c.err} · rungs ${s.base.prestige.rungs} (Prestige ${h.prestigeHeld}) · gold ${s.gold} · mercs ${h.mercs}, thralls ${h.thralls}, captives in pens ${s.roster.pens.length}`);
  console.log(`  Materials found ${c.matDrop + c.matPrize + c.matBought} (quest drops ${c.matDrop}, prizes ${c.matPrize}, bought ${c.matBought}; first week ${firstMat ?? '-'}; Smithy week ${smithy ?? '-'}) · identified ${c.matIdent} · relic prizes ${c.relicPrize} · relics owned ${s.roster.relics.length}`);
  console.log(`  captives met after the pens (Yard week ${yard ?? '-'}) ${c.capMetAfter}, before ${c.capMetBefore} · captive tickets bought ${c.capBought} · prizes ${c.prizes} (recruit ${c.recruitPrize}, captive ${c.captivePrize}, Material ${c.matPrize}, relic ${c.relicPrize}) · rare drops ${c.rareDrop} · rare reveals ${c.rareReveal}`);
}
