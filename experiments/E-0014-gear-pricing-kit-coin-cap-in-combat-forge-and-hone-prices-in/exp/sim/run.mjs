// E-0012 sim CLI. Options are key=value; any params.mjs key overrides (landRule=chance deathsDoor=false hit=1.2).
//   node run.mjs fight [seed] [level] group=brigands mode=designed policy=heuristic → a readable text fight log, REAL mercs (mercs.mjs) vs placeholder foes
//   node run.mjs fight [seed] squad=A lvl=3        → the old hand-made test squads (A, B, C)
//   node run.mjs merc [seed] [level]               → a merc sheet;  node run.mjs squad [seed] [level] mode=designed → the squad's sheets
//   foe scaling for reading logs at higher levels (placeholder foes are Lv 1 scale): foeHp=2 foeDmg=1.5 multiply every foe's HP / damage
//   node run.mjs quest [seed] groups=brigands,cult,ogre                       → a quest (fights in a row), summary + last fight log
//   node run.mjs battery n=200 lvl=3 policies=naive,heuristic,rollout squads=random,designed groups=brigands,cult,ogre,chief rn=60
//     squads: random | designed (real mercs, a new squad per fight: seed = fight seed) | A | B | C (test squads); lvls=1,5,10 runs several levels
import { P, withParams } from './params.mjs';
import * as E from './engine.mjs';
import { POLICIES, makeRollout } from './policy.mjs';
import { GROUPS } from './foes-placeholder.mjs';
import { SQUADS } from './mercs-test.mjs';
import { mercAt, squad, sheet } from './mercs.mjs';

const args = process.argv.slice(2), cmd = args[0] || 'fight', pos = args.filter(a => !a.includes('=')).slice(1);
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const over = {}; for (const [k, v] of Object.entries(opt)) if (k in P) over[k] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v;
const params = withParams(over), lvl = +(opt.lvl || pos[1] || 3);
const scaleFoe = d => (!opt.foeHp && !opt.foeDmg ? d : { ...d, hp: Math.round(d.hp * +(opt.foeHp || 1)), abilities: d.abilities.map(a => (a.dmg ? { ...a, dmg: Math.round(a.dmg * +(opt.foeDmg || 1)) } : a)) });
const foesOf = g => GROUPS[g].map(scaleFoe);
// a squad: test squads by letter, else real mercs (mode random | designed) from the given seed
const squadOf = (name, L, seed) => (SQUADS[name] ? SQUADS[name](L) : squad(seed, L, name));
const pol = name => (name === 'rollout' && (opt.K || opt.topN || opt.depth || opt.z) ? makeRollout({ K: opt.K && +opt.K, topN: opt.topN && +opt.topN, depth: opt.depth && +opt.depth, z: opt.z && +opt.z }) : POLICIES[name]);

if (cmd === 'fight') {
  const seed = +(pos[0] || 1), ms = squadOf(opt.squad || opt.mode || 'designed', lvl, seed);
  if (!SQUADS[opt.squad]) console.log(`squad (${opt.mode || 'designed'}, Lv ${lvl}): ` + ms.map((d, i) => `${i + 1} ${d.name} [${Object.keys(d.skills).join(', ')}] ${E.equip(d).map(a => a.name).join(' / ')}`).join('\n                     '));
  const f = E.newFight({ mercs: ms, foes: foesOf(opt.group || 'brigands'), seed, params });
  E.runFight(f, pol(opt.policy || 'heuristic')); console.log(f.log.join('\n'));
  if (E.warnings.size) console.log('warnings:', [...E.warnings].join('; '));
} else if (cmd === 'merc') {
  console.log(sheet(mercAt(+(pos[0] || 1), +(pos[1] || 1), +(opt.progress || 0))));
} else if (cmd === 'squad') {
  squad(+(pos[0] || 1), +(pos[1] || 1), opt.mode || 'designed').forEach((d, i) => console.log(`rank ${i + 1}: ` + sheet(d) + '\n'));
} else if (cmd === 'quest') {
  const seed = +(pos[0] || 1), groups = (opt.groups || 'brigands,cult,ogre').split(',');
  const q = E.runQuest({ mercs: squadOf(opt.squad || opt.mode || 'designed', lvl, seed), fights: groups.map(foesOf), policy: pol(opt.policy || 'heuristic'), seed, params, log: true });
  q.fights.forEach((r, i) => console.log(`fight ${i + 1} ${groups[i]}: ${r.result} in ${r.rounds} rounds, HP ${(r.hpFrac * 100).toFixed(0)}%, downed ${r.downed}, stress ${r.stress.toFixed(0)}`));
  console.log(q.won ? 'QUEST WON' : 'QUEST LOST', q.units.map(u => `${u.name} ${u.hp}/${u.maxHp} st ${u.stress}${u.injured ? ' injured' : ''}`).join(' · '));
  if (opt.log !== 'none') console.log(q.fights.at(-1).log.join('\n'));
} else if (cmd === 'battery') {
  const n = +(opt.n || 200), rn = +(opt.rn || Math.min(n, 60)), squads = (opt.squads || 'random,designed').split(','), groups = (opt.groups || Object.keys(GROUPS).join(',')).split(',');
  const pols = (opt.policies || 'naive,heuristic,rollout').split(','), lvls = (opt.lvls || String(lvl)).split(',').map(Number);
  console.log(`battery, ${n} fights per cell (rollout ${rn}), landRule ${params.landRule}, deathsDoor ${params.deathsDoor}${opt.foeHp || opt.foeDmg ? `, foes HP ×${opt.foeHp || 1} dmg ×${opt.foeDmg || 1}` : ''}`);
  console.log('lv  squad     group      policy     win%  rounds  HP left  downed  stress  ms/fight');
  const cache = new Map(), sq0 = (sq, L, s) => { const k = sq + L + '|' + s; if (!cache.has(k)) cache.set(k, squadOf(sq, L, s)); return cache.get(k); };
  for (const L of lvls) for (const sq of squads) for (const g of groups) for (const pn of pols) {
    const N = pn === 'rollout' ? rn : n, p = pol(pn); let w = 0, r = 0, hp = 0, dn = 0, st = 0, tf = 0;
    for (let s = 1; s <= N; s++) { const ms = sq0(sq, L, s), t0 = performance.now(); const f = E.newFight({ mercs: ms, foes: foesOf(g), seed: s * 101, params, log: false }); E.runFight(f, p); tf += performance.now() - t0; const m = E.summary(f); w += m.result === 'win'; r += m.rounds; hp += m.hpFrac; dn += m.downed; st += m.stress; }
    console.log(`${String(L).padEnd(3)} ${sq.padEnd(9)} ${g.padEnd(10)} ${pn.padEnd(10)} ${(100 * w / N).toFixed(0).padStart(4)}  ${(r / N).toFixed(1).padStart(6)}  ${(100 * hp / N).toFixed(0).padStart(6)}%  ${(dn / N).toFixed(2).padStart(6)}  ${(st / N).toFixed(0).padStart(6)}  ${(tf / N).toFixed(1).padStart(8)}`);
  }
  if (E.warnings.size) console.log('warnings:', [...E.warnings].join('; '));
}
