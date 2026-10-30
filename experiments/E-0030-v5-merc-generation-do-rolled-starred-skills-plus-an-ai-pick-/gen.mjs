// E-0030: roll v5 mercs by D-0298. node gen.mjs stats | node gen.mjs deals <seed> <n>
const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0), i = 0; while ((x -= w[i]) > 0) i++; return i; };
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Claude's working skill list: [name, attribute, min star]; universal skills every merc has at 1★
const UNIVERSAL = [['Farming','CON',0],['Construction','STR',0],['Woodcutting','STR',0],['Mining','STR',0],['Cooking','DEX',0],['Crafting','DEX',0]];
const SPECIAL = [['Doctor','INT',2],['Smithing','STR',0],['Tailoring','DEX',0],['Alchemy','INT',2],['Research','INT',2],['Negotiation','CHA',0],['Scouting','DEX',0],['Animal Handling','CHA',0],['Stealth','DEX',0],['Performance','CHA',0],['Leadership','CHA',2],['Lore','INT',3],['Engineering','INT',3]];
const BATTLE = [['Two-handed',0],['Polearm',0],['Weapon and Shield',0],['Dual Wield',0],['Single Weapon',0],['Unarmed',0],['Shooting',0],['Throwing',0],['Fire Magic',1.5],['Frost Magic',1.5],['Lightning Magic',2],['Holy Magic',2],['Dark Magic',2],['Animal Companion',2]];
const STARS = [1,1.5,2,2.5,3,3.5,4,4.5,5];
const COUNT = { 2:10, 3:20, 4:25, 5:25, 6:15, 7:5 };            // starred slots, merc star ignored (combat = one slot)
const BATTLE_N = [50, 10, 40];                                   // 0 / 1 / 2 battle skills
const OFFSET = process.env.TAIL ?  // A and B (OFFSET=1 / TAIL=1): merc star + an offset
  [[-1,15],[-0.5,20],[0,30],[0.5,18],[1,9],[1.5,4],[2,2.5],[2.5,1],[3,0.5]] // B: a long tail up
  : [[-1,15],[-0.5,20],[0,30],[0.5,20],[1,10],[1.5,5]]; // A: a slot's star around the merc's star
const BELL = { 5:.1, 6:1, 7:5, 8:14, 9:19, 10:21.8, 11:19, 12:14, 13:5, 14:1, 15:.1 }; // v4 attributes
const MERC_PULL = [30,22,18,12,8,5,3,1.5,0.5];                  // v4 early pull, for 'stats'
// C (default, designer: "the rolls should be distribution"): one distribution over 1½★–5★, tilted by the merc's star:
// weight q^steps, q = Q0 × 4^((merc★ − 1) / 4): falls off at low merc stars, flat at 3★, rises at high ones
const SLOT = [1.5,2,2.5,3,3.5,4,4.5,5], Q0 = +(process.env.Q0 || 0.4);
const tilt = ms => SLOT.map((_, i) => (Q0 * 4 ** ((ms - 1) / 4)) ** i);
const slotStar = process.env.OFFSET || process.env.TAIL
  ? (r, ms) => Math.min(5, Math.max(1.5, ms + OFFSET[pick(r, OFFSET.map(o => o[1]))][0]))
  : (r, ms) => SLOT[pick(r, tilt(ms))];
export function roll(r, ms) {
  const n = +Object.keys(COUNT)[pick(r, Object.values(COUNT))];
  const nb = pick(r, BATTLE_N);
  const stars = Array.from({ length: n }, () => slotStar(r, ms)).sort((a, b) => b - a);
  const attrs = Object.fromEntries(['STR','DEX','INT','CHA','CON'].map(a => [a, +Object.keys(BELL)[pick(r, Object.values(BELL))]]));
  // combat takes one slot: a random one of the rolled stars; each battle skill rolls its own star near it
  let combat = null, rest = stars;
  if (nb) { const i = Math.floor(r() * n); const cs = stars[i]; rest = stars.filter((_, j) => j !== i);
    const bs = [cs, nb === 2 ? slotStar(r, ms) : null].filter(Boolean).sort((a, b) => b - a);
    const ok = BATTLE.filter(b => b[1] <= bs[0]);
    combat = { stars: bs, deal: shuffle(r, ok).slice(0, nb === 2 ? 4 : 3).map(b => b[0]) }; }
  // the wild slot: one completely random skill, outside the AI's pick
  const nonBattle = [...UNIVERSAL, ...SPECIAL];
  const wildStar = rest.length ? rest.splice(Math.floor(r() * rest.length), 1)[0] : null;
  const wildPool = nonBattle.filter(s => s[2] <= wildStar);
  const wild = wildStar ? { skill: wildPool[Math.floor(r() * wildPool.length)][0], star: wildStar } : null;
  const best = rest[0] ?? 0;
  const deal = shuffle(r, nonBattle.filter(s => s[2] <= best && s[0] !== wild?.skill)).slice(0, rest.length * 2).map(s => s[0]);
  return { ms, n, nb, attrs, combat, wild, picks: rest.length, stars: rest, deal };
}
const [mode = 'stats', a = '1', b = '8'] = process.argv.slice(2);
if (mode === 'deals') {
  const r = rng(+a), ms = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5];
  for (let i = 0; i < +b; i++) console.log(JSON.stringify({ id: i + 1, ...roll(r, ms[i % ms.length]) }));
} else {
  const r = rng(7), N = 20000;
  console.log('merc★  avg starred  best star  P(any ≥3★)  P(any ≥4★)  P(combat)');
  for (const ms of STARS) { let best = 0, p3 = 0, p4 = 0, c = 0, n = 0;
    for (let i = 0; i < N; i++) { const m = roll(r, ms); const all = [...m.stars, ...(m.wild ? [m.wild.star] : []), ...(m.combat?.stars || [])];
      const mx = Math.max(...all); best += mx; p3 += mx >= 3; p4 += mx >= 4; c += !!m.combat; n += m.n; }
    console.log(`${String(ms).padEnd(6)} ${(n / N).toFixed(1).padStart(10)} ${(best / N).toFixed(2).padStart(10)} ${(100 * p3 / N).toFixed(0).padStart(10)}% ${(100 * p4 / N).toFixed(0).padStart(10)}% ${(100 * c / N).toFixed(0).padStart(9)}%`); }
}
