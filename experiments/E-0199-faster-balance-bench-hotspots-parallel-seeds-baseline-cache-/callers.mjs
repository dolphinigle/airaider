// node callers.mjs prof "fnName file" : inclusive time of target split by caller chain (2 levels)
import { readFileSync } from 'node:fs';
const p = JSON.parse(readFileSync(process.argv[2], 'utf8')); const target = process.argv[3]; const depth = Number(process.argv[4] ?? 2);
const byId = new Map(p.nodes.map(x => [x.id, x])); const parent = new Map();
for (const x of p.nodes) for (const c of x.children ?? []) parent.set(c, x.id);
const dt = new Map(); for (let i = 0; i < p.samples.length; i++) dt.set(p.samples[i], (dt.get(p.samples[i]) ?? 0) + (p.timeDeltas[i] ?? 0));
const name = x => `${x.callFrame.functionName || '(anon)'}@${x.callFrame.url.split('/').slice(-2).join('/')}:${x.callFrame.columnNumber}`;
const out = new Map(); let tot = 0;
for (const [id, t] of dt) {
  const chain = []; for (let c = id; c != null; c = parent.get(c)) chain.push(byId.get(c));
  const i = chain.findLastIndex(x => name(x).startsWith(target)); if (i < 0) continue; // outermost occurrence
  tot += t; const k = [name(chain[i]), ...chain.slice(i + 1, i + 1 + depth).map(name)].join(' <- ');
  out.set(k, (out.get(k) ?? 0) + t);
}
console.log(`${target}: ${(tot / 1e6).toFixed(2)}s`);
for (const [k, v] of [...out].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`${(v / 1e6).toFixed(2).padStart(6)}s ${k}`);
