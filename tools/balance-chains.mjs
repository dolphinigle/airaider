// D-1103 point 1351: the Production Chains page's Workers tab from the Balance Book's paper (derive.mjs D.workers21: the Lv 21 row's
// workers a production building for a merc and a thrall company, every goods on). Run after a balance change, then republish the page.
//   node tools/balance-chains.mjs        -> docs/production-chains.html (between the paper:workers21 markers)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { loadContent, ROOT } from './balance/content.mjs';
import { derive } from './balance/derive.mjs';
import { T } from './balance/tunables.mjs';

const file = path.join(ROOT, 'docs/production-chains.html'), html = fs.readFileSync(file, 'utf8');
// D-1103 point 1786: the Control buildings and their toggle goods are the page's (two of them are not in the engine yet)
const DEF = vm.runInNewContext(`${html.match(/\/\/ DEFAULT-START\n([\s\S]*?)\/\/ DEFAULT-END/)[1]}\n;DEFAULT`), control = DEF.control.map(b => [b, DEF.toggles.filter(x => x[0] === b).map(x => x[3])]);
const C1 = loadContent({}), C = { ...C1, controlToggles: control.map(x => x[1]) }, one = derive(C1).workers21.thrall; // one: the Torture Chamber alone, as the engine has it
// the recipes before the input shares (R80's quarter target), for the page's before column
const SH = [T.INPUT_SHARE_OF, T.INPUT_SHARE_AT]; T.INPUT_SHARE_OF = {}; T.INPUT_SHARE_AT = {};
const D0 = derive(C); [T.INPUT_SHARE_OF, T.INPUT_SHARE_AT] = SH;
const D = derive(C), w = D.workers21, r = D.rows[w.L - 1], th = D.thralls, mo = D.morale, c = th.company[w.L - 1];
const r2 = x => Math.round(x * 100) / 100;
const rec = (DD, g) => DD.goods[g].sources.filter(x => x.recipe?.length).map(x => ({ b: x.building, in: Object.fromEntries(Object.entries(x.inputs).map(([k, q]) => [k, r2(q)])), work: Math.round(x.work * 1000) / 1000 }));
const recipes = Object.keys(D.goods).filter(g => rec(D, g).length).map(g => ({ g, now: rec(D, g), was: rec(D0, g) }));
const data = {
  recipes, shareOf: T.INPUT_SHARE_OF, shareAt: T.INPUT_SHARE_AT, inputMin: T.INPUT_MIN,
  control, L: w.L, size: mo.inc[3], dread: th.inc[3], p: r.p, z: th.z, housing: th.h, perMaster: th.k,
  merc: { at: w.merc.at, total: r2(w.merc.total), have: r2(w.merc.have), people: r.m, producers: r2(r.producers), morale: r2(mo.staffN[w.L - 1]), prestige: r2(r.pStaff), free: r2(r.free) },
  thrall: { at: w.thrall.at, total: r2(w.thrall.total), one: one.at, oneTotal: r2(one.total), have: r2(w.thrall.have), people: r.m, mercs: r2(c.mercs), masters: r2(c.masters), thralls: r2(c.thralls), prestige: r2(r.pStaff), morale: r2(mo.staffN[w.L - 1]) },
};
const out = html.replace(/(\/\/ paper:workers21:start\n)[\s\S]*?(\/\/ paper:workers21:end)/, `$1const W21 = ${JSON.stringify(data)};\n$2`);
if (out === html && !html.includes('paper:workers21:start')) throw new Error('markers missing');
fs.writeFileSync(file, out);
console.log(`docs/production-chains.html: Lv ${w.L} workers, merc ${data.merc.total} of ${data.merc.have}, thrall ${data.thrall.total} of ${data.thrall.have}`);
