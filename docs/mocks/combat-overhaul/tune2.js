const { makeFight, QUESTS, STYLES, N } = require('./core.js');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function run(sq, q, R = 30) { let w = 0, T = 0, dn = 0, hp = 0, heal = 0, taken = 0; for (let r = 0; r < R; r++) { const S = makeFight(sq, q, rnd); while (!S.over) S.step(0.05); w += S.over === 'win'; T += S.time; dn += S.mercs.filter(m => m.out).length; hp += S.mercs.reduce((a, m) => a + m.hp, 0); heal += S.mercs.reduce((a, m) => a + m.healed, 0); taken += S.mercs.reduce((a, m) => a + m.taken, 0); } return `${String(Math.round(w / R * 100)).padStart(3)}% ${(T / R).toFixed(0).padStart(3)}s dn${(dn / R).toFixed(1)} hp${(hp / R).toFixed(0).padStart(3)}` + (heal ? ` heal/taken ${(heal / taken * 100).toFixed(0)}%` : ''); }
const qs = process.argv[2] ? process.argv[2].split(',') : Object.keys(QUESTS);
console.log('--- each style as the third merc beside Shield melee + Bow ranged (melee styles: as the front, beside Bow + Fire)');
for (const k of ['melee', 'ranged', 'black', 'white']) for (const st in STYLES[k]) {
  const sq = k === 'melee' ? [{ k, style: st }, { k: 'ranged', style: 'rapid' }, { k: 'black', style: 'fire' }] : [{ k: 'melee', style: 'guard' }, { k: 'ranged', style: 'rapid' }, { k, style: st }];
  console.log((k + '/' + st).padEnd(18) + qs.map(q => (q + ' ' + run(sq, q)).padEnd(40)).join(''));
}
console.log('--- healing stress');
for (const [name, sq] of [['white x3', ['white', 'white', 'white']], ['solo white', ['white']], ['guard+mend+mend', [{ k: 'melee', style: 'guard' }, 'white', 'white']], ['guard+mend+regrow', [{ k: 'melee', style: 'guard' }, 'white', { k: 'white', style: 'regrow' }]], ['guard+ward+mend', [{ k: 'melee', style: 'guard' }, { k: 'white', style: 'ward' }, 'white']], ['worker x3', ['worker', 'worker', 'worker']]])
  console.log(name.padEnd(18) + qs.map(q => (q + ' ' + run(sq, q)).padEnd(40)).join(''));
