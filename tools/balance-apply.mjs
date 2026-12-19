#!/usr/bin/env node
// Writes the derived balance numbers (tools/balance/derive.mjs) into the game: v5/src/engine/params.ts, each number citing its
// block of docs/design/balance-numbers.md, and the generated goods table v5/src/engine/data/balance.json. Re-runnable: it reads the
// engine's own tree first, so a tree with new entries (toggles, steps, upgrades) is priced by tier and kind with no edit here.
//   node tools/balance-apply.mjs --dry-run     print what would change (a summary, then the diff); writes nothing
//   node tools/balance-apply.mjs --except=start. --params-only   write every derived params key but the parked ones (D-1103 point 623); no data/balance.json
//   node tools/balance-apply.mjs --only=prestige.gate,prestige.purchase --params-only   write only a feature's own keys
//   node tools/balance-apply.mjs               write params.ts and data/balance.json
//   node tools/balance-apply.mjs --prune       also delete the old keys the numbers replace (only once the engine no longer reads them)
//   BAL_V5=/path/to/v5 ...                     another checkout's v5 (with --dry-run: read-only)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadContent, V5 } from './balance/content.mjs';
import { derive } from './balance/derive.mjs';
import { apply, index, prune } from './balance/params-edit.mjs';
import { T } from './balance/tunables.mjs';
import { writes } from './balance/writes.mjs';

const args = process.argv.slice(2), dry = args.includes('--dry-run'), C = loadContent({ fresh: true }), D = derive(C), P0 = C.P;
const r3 = x => Math.round(x * 1000) / 1000;
// --except a,b: skip the keys under these prefixes (the parked start.*, D-1103 point 623); --params-only: write params.ts, not data/balance.json
// (a feature pass writes only its own keys: never the whole paper while keys are parked)
const exceptArg = args.find(a => a.startsWith('--except='))?.slice(9), EXCEPT = exceptArg ? exceptArg.split(',').filter(Boolean) : [];
// --only=a,b: write only the keys at or under these paths (a feature's own keys, D-1103 point 1826)
const onlyArg = args.find(a => a.startsWith('--only='))?.slice(7), ONLY = onlyArg ? onlyArg.split(',').filter(Boolean) : null;
const paramsOnly = args.includes('--params-only');
const ops = writes(D, C).filter(o => !EXCEPT.some(p => o.path === p.replace(/\.$/, '') || o.path.startsWith(p.endsWith('.') ? p : `${p}.`)) && (!ONLY || ONLY.some(p => o.path === p || o.path.startsWith(`${p}.`))));

// the old keys the numbers above replace: delete each once the engine no longer reads it (--prune removes those still in the file)
const OLD = [
  ['base.goodValueWp', 'data/balance.json: a good\'s value'], ['base.chainPremium', 'data/balance.json (PRODUCTION_BONUS)'], ['base.minUnitWork', 'data/balance.json: a recipe\'s work'],
  ['base.toggleMod', 'base.toggleNet'], ['base.toggleInputShare', 'base.toggleNet (the draw is the net x W)'], ['base.relicModPerPoint', 'base.relicModCoef'], ['base.relicModCap', 'none (D-1022: no cap)'],
  ['morale.itemPoints', 'morale.levelWp x morale.pointsPerWp'], ['morale.itemWp', 'morale.levelWp'], ['morale.servicePerWp', 'morale.pointsPerWp, split over the units served'],
  ['prestige.buildingMax', 'prestige.buildingMaxW'], ['prestige.manpower.perRung', 'prestige.ladder.rungs'], ['prestige.ladder.first', 'prestige.ladder.rungs'], ['prestige.ladder.linear', 'prestige.ladder.rungs'], ['prestige.ladder.quad', 'prestige.ladder.rungs'], ['prestige.ladder.afterFirst', 'prestige.ladder.rungs'], ['prestige.ladder.round', 'prestige.ladder.rungs'],
  ['prestige.slotBase', 'prestige.purchase'], ['prestige.research', 'prestige.purchase by build tier'], ['prestige.tierStep', 'prestige.purchase'], ['prestige.otherNode', 'prestige.purchase'], ['prestige.relicSlotNode', 'prestige.purchase'],
  ['base.slotCopyGrowth', 'none: a copy costs its tier\'s price'], ['base.roomCopyStep', 'none: a room costs its tier\'s price'], ['morale.dreadFactor', 'morale.dreadLevelWp'],
  ['contracts.payPerWp', 'contracts.surplusWp'], ['contracts.payCap', 'contracts.surplusWp'], ['contracts.loanFeeMult', 'the merc\'s week + S'], ['contracts.captiveMult', 'the floor + S'],
  ['quest.budgetDifficulty', 'quest.mult'], ['quest.budgetLevelCap', 'none'], ['quest.budgetPerLevel', 'none'], ['quest.budgetPerStar', 'none (D-1019)'], ['quest.warRoomStarPerTier', 'none (D-1019)'], ['quest.warRoomEffPerStep', 'none (D-1019)'], ['quest.starFoeFactor', 'none (D-1019)'],
  ['items.share', 'quest.itemWp'], ['slots.skillCapTenths', 'none (D-1022)'], ['slots.attrCapTenths', 'none (D-1022)'], ['slots.askTypes.equip', 'none (D-1022)'],
];
// the engine reads built with this pass (E-0376 write phase), for a later reader of the numbers
const ENGINE_READS = [
  'data/balance.json: base/tree.ts goodValue, unitWork, inputUnits (a good\'s value, a recipe\'s work and each input\'s units a unit)',
  'morale.levelWp / dreadLevelWp / pointsPerWp: base/tree.ts itemWp, itemDrawShare, itemPoints (an item, merc or dread, draws one size at the spending level of its building, D-1048, D-1064)',
  'rationDraw: base/tree.ts, a merc\'s ration levelWp[0], a thrall\'s its tier-1 dread item (E-0378); morale.pointsPerWp for staff: base/wp.ts servicePoints (split over the units served)',
  'prestige.purchase: base/tree.ts nodeCost and base/actions.ts researchCost (by build tier)',
  'an unlimited slot\'s copies open a tier each: base/tree.ts buildTree',
];

const file = join(V5, 'src/engine/params.ts'), before = readFileSync(file, 'utf8');
let { text, report } = apply(before, ops);
let pruned = { removed: [], kept: [] };
if (args.includes('--prune')) { pruned = prune(text, OLD.map(o => o[0])); text = pruned.text; }

// the generated goods table: every good's value and every recipe's inputs and work, from the derivation
const balance = {
  note: 'GENERATED by tools/balance-apply.mjs from tools/balance (docs/design/balance-numbers.md "goods"). Never edit by hand: move a tunable and re-run.',
  productionBonus: T.PRODUCTION_BONUS,
  goods: Object.fromEntries(Object.values(D.goods).map(g => [g.name, { value: r3(g.value), size: g.size, sources: g.sources.map(s => ({ building: s.building, recipe: s.recipe, inputs: s.inputs, work: s.work })) }])),
  itemValueWp: D.items.tierWp,
};
const dataFile = join(V5, 'src/engine/data/balance.json'), dataText = `${JSON.stringify(balance, null, 1)}\n`, dataBefore = existsSync(dataFile) ? readFileSync(dataFile, 'utf8') : null;

const count = s => report.filter(r => r.state === s).length;
console.log(`# balance-apply ${dry ? '(dry run)' : ''} on ${V5}`);
console.log(`params.ts: ${count('set')} changed, ${count('new')} new keys, ${count('same')} already right, ${count('missing')} missing; ${D.indicators.length} indicators left`);
for (const r of report.filter(x => x.state === 'missing')) console.log(`  MISSING ${r.path}: expected from ${r.from}; not written`);
for (const r of report.filter(x => x.state === 'new')) console.log(`  NEW     ${r.path} (a new key)`);
for (const r of report.filter(x => x.state === 'set')) console.log(`  SET     ${r.path}: ${r.old.length > 70 ? `${r.old.slice(0, 67)}...` : r.old} -> ${JSON.stringify(r.value).slice(0, 90)}`);
console.log(`data/balance.json: ${dataBefore == null ? 'new file' : dataBefore === dataText ? 'already right' : 'changed'} (${Object.keys(balance.goods).length} goods)`);
const left = index(text).entries, still = OLD.filter(([p]) => left.has(p));
console.log(`\nOld keys the numbers replace (${args.includes('--prune') ? `${pruned.removed.length} pruned` : 'delete once the engine stops reading them, or --prune'}):`);
for (const [p, by] of OLD) console.log(`  ${pruned.removed.includes(p) ? 'pruned ' : still.some(s => s[0] === p) ? 'present' : 'gone   '} ${p} -> ${by}`);
for (const [p, why] of pruned.kept) console.log(`  KEPT ${p}: ${why}`);
console.log('\nWhere the engine reads the new keys:');
for (const x of ENGINE_READS) console.log(`  - ${x}`);

if (dry) {
  if (!args.includes('--no-diff')) {
    const dir = mkdtempSync(join(tmpdir(), 'bal-apply-')), tmp = join(dir, 'params.ts');
    writeFileSync(tmp, text);
    console.log('\n# diff of params.ts');
    try { execFileSync('diff', ['-u', '--label', 'params.ts', '--label', 'params.ts (applied)', file, tmp], { encoding: 'utf8' }); console.log('(no change)'); } catch (e) { console.log(e.stdout); }
  }
} else {
  if (text !== before) writeFileSync(file, text);
  if (!paramsOnly && dataText !== dataBefore) writeFileSync(dataFile, dataText);
  console.log('\nwritten.');
}
