// A CHECK of tools/balance/loot.mjs against the engine's own pull (not a tuning input): the engine's loot() N times vs the paper's DP
import { newGame, P } from '/home/irvan/airaider-loot/v5/src/engine/index';
import { loot, difficultyRarity } from '/home/irvan/airaider-loot/v5/src/engine/loot';
import { goodValue } from '/home/irvan/airaider-loot/v5/src/engine/base/tree';
import { GOODS } from '/home/irvan/airaider-loot/v5/src/engine/data';
// @ts-ignore
import { lootModel, lootSum } from '/home/irvan/airaider-loot/tools/balance/loot.mjs';
// @ts-ignore
import { loadContent } from '/home/irvan/airaider-loot/tools/balance/content.mjs';
const C = loadContent();
const gg = [0, 1, 2, 3, 4].map(t => Object.values(GOODS).filter((g: any) => g.tier === t).map((g: any) => Math.round(goodValue(g.name) * 10 * 100) / 100).sort((a, b) => a - b));
const M = lootModel(C, { easyReward: (L: number) => P.loot.easyReward[Math.max(1, Math.min(21, Math.round(L))) - 1]!, goodGold: gg, weights: P.loot.ticketWeights });
const N = 20000;
for (const [d, B] of [['easy', 90], ['medium', 400], ['hard', 2000], ['nightmare', 8000]] as [string, number][]) {
  const s = newGame({ seed: 7 }); const { cap, ir } = difficultyRarity(d); const acc = { gold: 0, goods: 0, kind: 0, box: 0, rec: 0, items: 0 };
  for (let i = 0; i < N; i++) { const p = loot(s, B, { cap, ir, level: 5, from: 'quest' }); acc.gold += p.gold;
    const walk = (ds: any[], top: boolean) => { for (const x of ds) { if (x.kind === 'goods') acc.goods += x.qty * goodValue(x.good) * 10; else if (x.kind === 'box') { acc.box += top ? 1 : 0; acc.gold += x.box.gold; walk(x.box.contents, false); } else { acc.kind += x.kind === 'item' ? x.value : x.ticket.kind === 'material' ? x.ticket.value : x.value; if (x.kind === 'ticket' && x.ticket.kind === 'recruit') acc.rec++; if (x.kind === 'item') acc.items++; } } };
    walk(p.drops, true); }
  const v = lootSum(M.pull(d, B, { goodsMax: 2, pens: false, forge: false }));
  console.log(d, B, 'engine', (acc.gold / N).toFixed(1), (acc.goods / N).toFixed(1), (acc.kind / N).toFixed(1), (acc.box / N).toFixed(3), (acc.rec / N).toFixed(4), '| paper', v.gold.toFixed(1), v.goods.toFixed(1), v.kind.toFixed(1), v.box.toFixed(3), v.rec.toFixed(4));
}
