// node prof.mjs file.cpuprofile [n]: self time and inclusive time by function, self time by file
import { readFileSync } from 'node:fs';
const p = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const n = Number(process.argv[3] ?? 30);
const byId = new Map(p.nodes.map(x => [x.id, x]));
const dt = new Map();
for (let i = 0; i < p.samples.length; i++) dt.set(p.samples[i], (dt.get(p.samples[i]) ?? 0) + (p.timeDeltas[i] ?? 0));
const total = [...dt.values()].reduce((a, b) => a + b, 0);
const parent = new Map();
for (const x of p.nodes) for (const c of x.children ?? []) parent.set(c, x.id);
const key = x => `${x.callFrame.functionName || '(anon)'} ${x.callFrame.url.split('/').slice(-2).join('/')}:${x.callFrame.lineNumber + 1}`;
const self = new Map(), file = new Map(), incl = new Map();
for (const [id, t] of dt) {
  const x = byId.get(id);
  self.set(key(x), (self.get(key(x)) ?? 0) + t);
  const f = x.callFrame.url.split('/').slice(-2).join('/') || x.callFrame.functionName;
  file.set(f, (file.get(f) ?? 0) + t);
  const seen = new Set();
  for (let c = id; c != null; c = parent.get(c)) { const k = key(byId.get(c)); if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) ?? 0) + t); } }
}
const show = (m, title) => { console.log(`\n== ${title}`); for (const [k, v] of [...m].sort((a, b) => b[1] - a[1]).slice(0, n)) console.log(`${(v / total * 100).toFixed(1).padStart(5)}%  ${(v / 1e6).toFixed(2).padStart(7)}s  ${k}`); };
console.log(`total ${(total / 1e6).toFixed(2)}s`);
show(self, 'self by function'); show(file, 'self by file'); show(incl, 'inclusive by function');
