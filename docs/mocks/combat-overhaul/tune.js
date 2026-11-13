const { makeFight, QUESTS } = require('./core.js');
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const squads = ['melee,ranged,black','melee,ranged,ranged','melee,black,black','melee,melee,melee','ranged,ranged,ranged','melee,ranged,white','melee,black,white','ranged,black,white','black,black,black','melee,melee,white','worker,worker,worker','melee','ranged','black','white','worker'];
const row = ['squad'.padEnd(22), ...Object.keys(QUESTS).map(q => q.padEnd(16))].join('');
console.log(row);
for (const s of squads) {
  let out = s.padEnd(22);
  for (const q of Object.keys(QUESTS)) {
    let w = 0, T = 0, hp = 0, acts = 0; const R = 20;
    for (let r = 0; r < R; r++) { const S = makeFight(s.split(','), q, rnd); while (!S.over) acts += S.step(0.05).filter(a => a.t === 'swing' || a.t === 'bolt' || a.t === 'wave').length; if (S.over === 'win') w++; T += S.time; hp += S.mercs.reduce((a, m) => a + m.hp, 0) / S.mercs.length; }
    out += `${w === R ? 'WIN ' : w === 0 ? 'lose' : (w + '/' + R).padEnd(4)} ${(T / R).toFixed(0).padStart(3)}s hp${(hp / R).toFixed(0).padStart(3)} `.padEnd(16);
  }
  console.log(out);
}
