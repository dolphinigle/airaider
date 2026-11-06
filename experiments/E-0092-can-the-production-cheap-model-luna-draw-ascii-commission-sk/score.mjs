import { readFileSync, existsSync } from 'node:fs';
import { VOCAB } from './lab.mjs';
const key = JSON.parse(readFileSync('raw/key.json','utf8'));
const idx = {}; // item number -> key
key.forEach(k => idx[k.id] = k);
const conds = { A:'with note', B:'sketch only' };
const tot = {};
const perTag = {}; VOCAB.forEach(v => perTag[v] = { A:[0,0], B:[0,0] });
for (const c of ['A','B']) for (const k of [1,2]) {
  const f = `raw/out${c}${k}.json`; if (!existsSync(f)) { console.log('missing', f); continue; }
  const g = JSON.parse(readFileSync(f,'utf8'));
  for (const [n, v] of Object.entries(g)) {
    const item = idx[+n]; const hit = v.guess.filter(t => item.ans.includes(t)).length;
    const key2 = `${c}-t${item.tier}`; tot[key2] ??= { n:0, hits:0, full:0, ge2:0, conf:0 };
    const t = tot[key2]; t.n++; t.hits += hit; t.full += hit===3; t.ge2 += hit>=2; t.conf += v.conf;
    item.ans.forEach(a => { perTag[a][c][1]++; if (v.guess.includes(a)) perTag[a][c][0]++; });
  }
}
console.log('cond-tier   n  mean-hits(of 3)  full  >=2  conf   (chance 0.75 hits)');
for (const k of Object.keys(tot).sort()) { const t = tot[k]; console.log(k.padEnd(8), String(t.n).padStart(3), (t.hits/t.n).toFixed(2).padStart(10), String(t.full).padStart(8), String(t.ge2).padStart(5), (t.conf/t.n).toFixed(1).padStart(6)); }
console.log('\nper-tag recall  A(with note)  B(sketch only)');
for (const v of VOCAB) console.log(v.padEnd(10), `${perTag[v].A[0]}/${perTag[v].A[1]}`.padEnd(8), `${perTag[v].B[0]}/${perTag[v].B[1]}`);
