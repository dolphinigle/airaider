// node worth.mjs: what today's rolled mercs are worth in Build points, and how often one is worth exactly the budget (about 5 s)
import fs from 'fs'; const m = { exports: {} }; new Function('module', fs.readFileSync(new URL('./page/roll.js', import.meta.url), 'utf8'))(m); const { natural, rollTo, worth } = m.exports;
for (const [name, lead] of [['founder', 1], ['recruit', 0]]) {
  const N = 200000, w = Array.from({ length: N }, () => worth(natural(lead))).sort((a, b) => a - b), q = p => w[Math.floor(N * p)], bins = {}; for (const x of w) { const b = Math.floor(x / 10) * 10; bins[b] = (bins[b] || 0) + 1; }
  console.log(name, 'mean', (w.reduce((a, b) => a + b) / N).toFixed(1), 'p10/50/90', q(.1), q(.5), q(.9), 'median best of 20 rolls', q(.5 ** (1 / 20)), 'under 30', (w.filter(x => x < 30).length / N * 100).toFixed(0) + '%', 'exactly 30/45/50/70/100', [30, 45, 50, 70, 100].map(b => (w.filter(x => x === b).length / N * 100).toFixed(2) + '%').join(' '));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(bins).map(([k, v]) => [k, +(v / N * 100).toFixed(1)]).sort((a, b) => a[0] - b[0]))));
}
for (const b of [30, 50, 100]) for (let i = 0; i < 4; i++) { const m = rollTo(b, 1); console.log(b, JSON.stringify(m)); }
for (let i = 0; i < 4; i++) console.log('mate', JSON.stringify(rollTo(45, 0, [i % 2 ? 'Cooking' : 'Leadership'])));
