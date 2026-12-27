// The points (D-1103 points 907-910, reworked after 2914) and today's roll (v5 roster newMerc), small enough for the page. Node reads it too (../worth.mjs).
const STARS = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], SPRICE = { 1.5: 4, 2: 5, 2.5: 7, 3: 10, 3.5: 14, 4: 19, 4.5: 26, 5: 36 };
const APRICE = { 5: -10, 6: -8, 7: -6, 8: -4, 9: -2, 10: 0, 11: 4, 12: 10, 13: 19, 14: 33, 15: 55 }, ATTRS = ['STR', 'DEX', 'INT', 'CHA', 'CON'];
const FIGHT = ['Melee', 'Ranged', 'Magic', 'Spirit'], COMMON = ['Nature', 'Athletics', 'Survival'];
const WORK = [...COMMON, 'Cooking', 'Crafting', 'Tailoring', 'Mining', 'Negotiation', 'Intimidation', 'Artistry', 'Leadership', 'Lore', 'Smithing', 'Roguery', 'Animal Handling', 'Doctor', 'Alchemy'];
const MIN = { Artistry: 2, Leadership: 2, Lore: 2, Smithing: 2, Roguery: 2, 'Animal Handling': 2, Doctor: 2, Magic: 2, Spirit: 2, Alchemy: 3 }, minStar = k => MIN[k] || 1.5;
const BODY = [['Strong', 'Weak'], ['Tough', 'Frail'], ['Nimble', 'Clumsy'], ['Clever', 'Dim'], ['Good-looking', 'Ugly', 'Very good-looking', 'Very ugly']], MOOD = ['Sanguine', 'Optimist', 'Pessimist', 'Depressive'];
const PAIRS = [['Brave', 'Craven'], ['Calm', 'Wrathful'], ['Humble', 'Proud'], ['Patient', 'Reckless'], ['Gregarious', 'Quiet'], ['Kind', 'Cruel'], ['Stubborn', 'Fickle'], ['Zealous', 'Cynical'], ['Chaste', 'Lustful'], ['Honest', 'Deceitful'], ['Temperate', 'Greedy'], ['Diligent', 'Lazy']];
const TPRICE = { Strong: 7, Tough: 7, Nimble: 7, Clever: 7, 'Good-looking': 7, Optimist: 7, Weak: -3, Frail: -3, Clumsy: -3, Dim: -3, Ugly: -3, 'Very ugly': -5, 'Very good-looking': 18, Sanguine: 18, Pessimist: -3, Depressive: -5 }, tp = t => TPRICE[t] || 5; // the character traits 5
const R = Math.random, pick = a => a[Math.floor(R() * a.length)];
const wt = (v, w) => { let x = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < v.length; i++) if ((x -= w[i]) < 0) return v[i]; return v[v.length - 1]; };
const some = (a, n) => { a = [...a]; const o = []; while (n-- > 0 && a.length) o.push(a.splice(Math.floor(R() * a.length), 1)[0]); return o; };
const starAt = lo => { const s = STARS.filter(x => x >= lo); return wt(s, s.map((_, i) => 0.4 ** i)); };
const attr = () => wt([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [.1, 1, 5, 13.9, 19, 22, 19, 13.9, 5, 1, .1]);
function worth(m) { return Object.values(m.skills).reduce((a, s) => a + SPRICE[s], 0) + ATTRS.reduce((a, k) => a + APRICE[m.attrs[k]], 0) + m.traits.reduce((a, t) => a + tp(t), 0); }
function natural(lead, need = []) { // one merc rolled as today; lead: any one skill from 4 stars; need: skills it must hold
  const m = { skills: {}, attrs: Object.fromEntries(ATTRS.map(a => [a, attr()])), traits: [] }, n = wt([2, 3, 4, 5], [5, 55, 37, 3]), f = wt([0, 1, 2], [50, 35, 15]), held = () => FIGHT.filter(k => m.skills[k]).length;
  if (lead) m.skills[pick([...FIGHT, ...WORK])] = starAt(4);
  for (const k of need) m.skills[k] = starAt(minStar(k));
  for (const k of some(FIGHT.filter(k => !m.skills[k]), f - held())) m.skills[k] = starAt(minStar(k));
  for (const k of some(WORK.filter(k => !m.skills[k]), n - Object.keys(m.skills).length)) m.skills[k] = starAt(minStar(k));
  for (const p of some(BODY, wt([0, 1, 2, 3], [70, 25, 4, 1]))) m.traits.push(p.length > 2 ? wt(p, [3, 3, 1, 1]) : pick(p));
  for (const p of some(PAIRS, wt([1, 2, 3], [25, 50, 25]))) m.traits.push(pick(p));
  if (R() < 0.3) m.traits.push(pick(MOOD));
  return m;
}
function rollTo(points, lead, need) { for (let i = 0; i < 60000; i++) { const m = natural(lead, need); if (worth(m) === points) { m.tries = i + 1; return m; } } return null; } // today's roll, kept only when it is worth exactly the points
if (typeof module !== 'undefined') module.exports = { natural, rollTo, worth, STARS, SPRICE, APRICE };
