// E-0208 color variety check (designer: "also for color shceme, its varied?"): node color-check.mjs [--list]
// Rules (designer: "but the color SCHEMES should be varied"): (1) within a table, no two schemes closer than 35 (mean RGB distance after the best matching of the three colors);
// (2) within a gender, no two schemes from different races closer than 30. Only the COMBINATION counts (designer: "color scheme
// combination*", "its fine for some to be more common than others individually"): single colors and main hues may repeat freely;
// the hue spread and hex reuse are printed for information only. Exits 1 on a combination failure; --list prints every pair.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const list = process.argv.includes('--list');
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const sd = (s, t) => Math.min(...PERMS.map(p => (dist(s[0][1], t[p[0]][1]) + dist(s[1][1], t[p[1]][1]) + dist(s[2][1], t[p[2]][1])) / 3));
function hue(h) {
  const [r, g, b] = rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.15 || l < 0.12 || l > 0.9) return 'neutral';
  let H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H = (H * 60 + 360) % 360;
  if ((H < 45 || H >= 20 && H < 45) && l < 0.35) return 'brown';
  return ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'][Math.floor(((H + 20) % 360) / 45)];
}
const T = {};
for (const f of fs.readdirSync(path.join(here, 'table')).filter(f => f.endsWith('.json'))) T[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(here, 'table', f), 'utf8'));
let bad = 0; const out = [];
for (const [t, rows] of Object.entries(T)) {
  const p = [];
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) { const v = sd(rows[i].colors, rows[j].colors); if (v < 35) p.push(`same table ${rows[i].key} ~ ${rows[j].key} (${v.toFixed(0)})`); }
  const c = {}; for (const r of rows) { const k = hue(r.colors[0][1]); c[k] = (c[k] ?? 0) + 1; }
  const fams = Object.keys(c).filter(k => k !== 'neutral').length;
  out.push(`${t}: ${p.length ? p.length + ' problem(s)' : 'ok'}  main hues ${JSON.stringify(c)}`); if (list || p.length < 4) for (const x of p) out.push('  ' + x); else out.push(`  ${p[0]} … (--list for all)`);
  if (p.length) bad++;
}
for (const g of ['man', 'woman']) {
  const rs = Object.entries(T).filter(([t]) => t.endsWith('-' + g)).flatMap(([t, rows]) => rows.map(r => [t, r]));
  const p = [];
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i][0] !== rs[j][0]) { const v = sd(rs[i][1].colors, rs[j][1].colors); if (v < 30) p.push(`${rs[i][0]}/${rs[i][1].key} ~ ${rs[j][0]}/${rs[j][1].key} (${v.toFixed(0)})`); }
  out.push(`${g} across races: ${p.length ? p.length + ' near-identical pair(s)' : 'ok'}`); for (const x of (list ? p : p.slice(0, 5))) out.push('  ' + x);
  if (p.length) bad++;
}
const hx = {}; for (const rows of Object.values(T)) for (const r of rows) for (const c of r.colors) { const k = c[1].toLowerCase(); hx[k] = (hx[k] ?? 0) + 1; }
const over = Object.entries(hx).filter(([, n]) => n > 8).sort((a, b) => b[1] - a[1]);
out.push(`hex reuse (info): ${over.slice(0, 8).map(([k, n]) => `${k}×${n}`).join(' ') || 'none over 8'}`);
console.log(out.join('\n'));
process.exit(bad ? 1 : 0);
