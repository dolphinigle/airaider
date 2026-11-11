// E-0175: the world level replay mock. Reads board-diag.ts's JSON and replays each week's board with the cards re-levelled to a
// world level (models.mjs), then a competent chooser takes the best card it likely wins. Two odds readings:
//   lin: the pressure design's shift, the shown odds minus 20 points a level the card moved (clamped 2..98%);
//   eng: the card's odds played out by the engine at its new level with the same squad (board-diag.ts's estimateQuest).
// npx tsx replay.ts raw/s1-3x240.json raw/s4-8x120.json [--per-seed]
import { readFileSync } from 'node:fs';
import { questBudget } from '../../v5/src/engine/index';
import type { Difficulty } from '../../v5/src/engine/types';
import { HABITS } from '../../v5/src/cli/policy';
import { NEW_OFFSET, REPLAY_MODELS as MODELS, worldLevel } from './models.mjs';

interface Card { diff: Difficulty; level: number; star: number; size: number; budget: number; win: number | null; downs: number | null; eng: Record<string, number> }
interface WeekRec { week: number; rungs: number; base: number; cards: Card[]; taken: string | null; outcome: string | null }
const files = process.argv.slice(2).filter(a => a.endsWith('.json'));
const perSeed = process.argv.includes('--per-seed');
const mi = process.argv.indexOf('--models'), PICK: string[] = mi > 0 ? process.argv[mi + 1]!.split(';') : MODELS; // e.g. --models '4+rungs/5;4+rungs/5 c2'
const modeArg = process.argv.includes('--eng-only') ? ['eng'] : ['eng', 'lin'];
const runs: { seed: number; weeks: WeekRec[] }[] = files.flatMap(f => JSON.parse(readFileSync(f, 'utf8')));
runs.sort((a, b) => a.seed - b.seed);

const SHIFT = 0.2, LO = 0.02, HI = 0.98, BAND = 30;
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const pct = (x: number): string => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '-');
const r1 = (x: number): string => (Number.isFinite(x) ? (Math.round(x * 10) / 10).toFixed(1) : '-');
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

type Mode = 'lin' | 'eng';
interface Wk { week: number; diffWorld: number; easy: number | null; best: number; taken: { diff: string; odds: number; pay: number } | null }

/** A card's played-out odds at level L: the recorded play-out, else interpolated between the nearest recorded levels, else 20 points a level past the nearest. */
let exact = 0, guessed = 0;
function engAt(c: Card, L: number): number {
  if (c.eng[L] != null) { exact++; return c.eng[L]!; }
  guessed++;
  const ks = Object.keys(c.eng).map(Number).sort((a, b) => a - b);
  if (!ks.length) return clamp(c.win! - SHIFT * (L - c.level), LO, HI);
  const lo = ks.filter(k => k < L).at(-1), hi = ks.find(k => k > L);
  if (lo != null && hi != null) return c.eng[lo]! + (c.eng[hi]! - c.eng[lo]!) * (L - lo) / (hi - lo);
  return lo != null ? clamp(c.eng[lo]! - SHIFT * (L - lo), LO, HI) : clamp(c.eng[hi!]! + SHIFT * (hi! - L), LO, HI);
}

/** One week under a model ('now' = today's board) and an odds reading. */
function replayWeek(w: WeekRec, model: string, mode: Mode): Wk {
  const world = model === 'now' ? w.base : worldLevel(model, w.rungs, w.week, w.base);
  const cards = w.cards.filter(c => c.win != null).map(c => {
    const L = model === 'now' ? c.level : clamp(world + NEW_OFFSET[c.diff], 1, 25);
    const lin = clamp(c.win! - SHIFT * (L - c.level), LO, HI);
    const odds = mode === 'lin' ? (model === 'now' ? c.win! : lin) : engAt(c, L);
    const budget = c.budget * questBudget(c.size, c.diff, L, c.star) / questBudget(c.size, c.diff, c.level, c.star);
    return { diff: c.diff, odds, budget };
  });
  const easyB = cards.find(c => c.diff === 'easy')?.budget ?? 0;
  let taken: Wk['taken'] = null, bestV = -Infinity;
  for (const c of cards) {
    if (c.odds < HABITS.minWin) continue;
    const v = c.odds * c.budget - (1 - c.odds) * HABITS.injuryCost * easyB; // a loss costs about one merc down
    if (v > bestV) { bestV = v; taken = { diff: c.diff, odds: c.odds, pay: c.odds * c.budget }; }
  }
  return { week: w.week, diffWorld: w.base - world, easy: cards.find(c => c.diff === 'easy')?.odds ?? null, best: Math.max(0, ...cards.map(c => c.odds)), taken };
}

interface Row { taken: number; takeShare: number; easy: number; easyU70: number; bestU40: number; hard: number; sqMinusWorld: number; pay: number; n: number }
function rowOf(ws: Wk[]): Row {
  const t = ws.filter(w => w.taken);
  return {
    taken: mean(t.map(w => w.taken!.odds)), takeShare: t.length / Math.max(1, ws.length),
    easy: mean(ws.filter(w => w.easy != null).map(w => w.easy!)), easyU70: ws.filter(w => w.easy != null && w.easy < 0.7).length / Math.max(1, ws.length),
    bestU40: ws.filter(w => w.best < 0.4).length / Math.max(1, ws.length), hard: t.filter(w => w.taken!.diff === 'hard').length / Math.max(1, t.length),
    sqMinusWorld: mean(ws.map(w => w.diffWorld)), pay: mean(ws.map(w => w.taken?.pay ?? 0)), n: ws.length,
  };
}
const longest = (ws: Wk[], f: (w: Wk) => boolean): number => { let b = 0, c = 0; for (const w of ws) { c = f(w) ? c + 1 : 0; b = Math.max(b, c); } return b; };

const HEAD = 'band    | taken odds | took | easy card | easy<70 | best<40 | hard | squad-world | pay/wk vs now';
const line = (label: string, r: Row, nowPay: number): string =>
  `${label.padEnd(8)}| ${pct(r.taken).padEnd(10)} | ${pct(r.takeShare).padEnd(4)} | ${pct(r.easy).padEnd(9)} | ${pct(r.easyU70).padEnd(7)} | ${pct(r.bestU40).padEnd(7)} | ${pct(r.hard).padEnd(4)} | ${r1(r.sqMinusWorld).padEnd(11)} | ${nowPay ? pct(r.pay / nowPay) : '-'}`;

for (const mode of modeArg as Mode[]) {
  for (const model of ['now', ...PICK]) {
    console.log(`\n=== ${model === 'now' ? 'now (squad level, cards -1/+1/+1)' : `world = ${model}${model.includes(' c') ? '' : ', clamp squad +-4'}, cards -1/0/+1`} · odds: ${mode === 'eng' ? 'engine play-out at the new level' : 'shown -20 pts a level'}`);
    exact = 0; guessed = 0;
    const all = runs.map(r => ({ seed: r.seed, ws: r.weeks.map(w => replayWeek(w, model, mode)), now: r.weeks.map(w => replayWeek(w, 'now', mode)) }));
    // pooled by band: weeks 1-120 over every seed (8), weeks 121-240 over the 240-week seeds (3)
    console.log(HEAD);
    const maxW = Math.max(...runs.map(r => r.weeks.length));
    for (let a = 0; a < maxW; a += BAND) {
      const sel = (xs: Wk[]): Wk[] => xs.filter(w => w.week > a && w.week <= a + BAND);
      const ws = all.flatMap(x => sel(x.ws)), now = all.flatMap(x => sel(x.now));
      const n = all.filter(x => sel(x.ws).length).length;
      console.log(line(`${a + 1}-${a + BAND}`, rowOf(ws), rowOf(now).pay) + ` (${n} seeds)`);
    }
    // per seed: the taken-odds spread across bands (pass > 20 points), the easy card's lowest band, the longest run under 40% (fail > 4 weeks)
    const spread = all.map(x => { const bs: number[] = []; for (let a = 0; a < x.ws.length; a += BAND) bs.push(rowOf(x.ws.filter(w => w.week > a && w.week <= a + BAND)).taken); return Math.max(...bs.filter(Number.isFinite)) - Math.min(...bs.filter(Number.isFinite)); });
    if (mode === 'eng') console.log(`engine odds played out at the exact level for ${pct(exact / Math.max(1, exact + guessed))} of cards (the rest interpolated)`);
    console.log(`per seed ${all.map(x => x.seed).join(' ')}: taken-odds spread across bands ${spread.map(x => Math.round(x * 100)).join(' ')} pts · longest run best<40% ${all.map(x => longest(x.ws, w => w.best < 0.4)).join(' ')} wk · longest run easy<70% ${all.map(x => longest(x.ws, w => w.easy != null && w.easy < 0.7)).join(' ')} wk`);
    if (perSeed) for (const x of all) {
      console.log(`  seed ${x.seed}`);
      for (let a = 0; a < x.ws.length; a += BAND) {
        const sel = (xs: Wk[]): Wk[] => xs.filter(w => w.week > a && w.week <= a + BAND);
        console.log('  ' + line(`${a + 1}-${a + BAND}`, rowOf(sel(x.ws)), rowOf(sel(x.now)).pay));
      }
    }
  }
}
// a check that the recorder saw what the bench did: the auto-player's own takes, by band (shown odds of the card taken)
console.log('\n=== check: the auto-player\'s actual takes (shown odds of the card taken, hard share, win rate)');
const maxW = Math.max(...runs.map(r => r.weeks.length));
for (let a = 0; a < maxW; a += BAND) {
  const ws = runs.flatMap(r => r.weeks.filter(w => w.week > a && w.week <= a + BAND && w.taken));
  const odds = ws.map(w => w.cards.find(c => c.diff === w.taken)?.win).filter((x): x is number => x != null);
  console.log(`${a + 1}-${a + BAND}: taken ${ws.length}, shown odds ${pct(mean(odds))}, hard ${pct(ws.filter(w => w.taken === 'hard').length / Math.max(1, ws.length))}, won ${pct(ws.filter(w => w.outcome === 'win').length / Math.max(1, ws.length))}`);
}
