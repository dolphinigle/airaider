// How often the two labellers chose the same word, word by word: node agree.mjs
import fs from 'node:fs';
const RAW = import.meta.dirname + '/raw/', all = d => Object.assign({}, ...(fs.existsSync(RAW + d) ? fs.readdirSync(RAW + d).map(f => JSON.parse(fs.readFileSync(`${RAW}${d}/${f}`))) : []));
const NAMES = { rooms: ['ground'], curios: ['thing', 'action'], foes: ['weapon', 'body', 'voice'], mercs: ['weapon', 'body'] };
for (const [k, names] of Object.entries(NAMES)) {
  const a = all(k + '-opus'), b = all(k + '-haiku'), s = all(k + '-settle'), same = names.map(() => 0), n = names.map(() => 0); let rows = 0, off = 0, third = 0;
  for (const key of Object.keys(a)) { if (!b[key]) continue; rows++; a[key].forEach((w, i) => { const c = Math.min(i, names.length - 1); n[c]++; if (w === b[key][i]) same[c]++; }); if (a[key].join() !== b[key].join()) { off++; if (s[key]) third += s[key].join() === a[key].join(); } }
  console.log(k, `${rows} rows, ${off} differ somewhere, settled ${Object.keys(s).length} (first labeller's words kept whole in ${third})`, names.map((x, i) => `${x} ${(100 * same[i] / n[i]).toFixed(1)}% of ${n[i]}`).join(', '));
}
