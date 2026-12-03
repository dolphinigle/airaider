// D-1123: relationships and the Morale moodlets (design/relationships.artifact.html; D-1103 points 431-450, 491-492). Golden values on seed 7.
import { forPick } from './board';
import { describe, expect, it } from 'vitest';
import { P, choices, memoryText, newGame, step } from '../src/engine';
import {
  attracted, blurb, breakupChance, chemParts, chemistry, fixedOpinion, giveMoodlet, goodChance, joinKin, kinTie, kinWord, moodletMorale, moodletPoints, moodletRows,
  nextStatus, opinion, opinionMoodlets, pairKey, pointsMorale, relationsStep, relationsView, relationsWeek, rollOrientation, romanceChance, seedPairs, spark, tieDamage, unitGone,
} from '../src/engine/relations';
import { newMerc } from '../src/engine/roster';
import type { Choice, GameState, Merc, PairState, Trait } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { autoPick } from '../src/cli/policy';

const go = (s: GameState, f: (c: Choice) => boolean): GameState => {
  s = forPick(s, f);
  const c = choices(s).find(f);
  if (!c) throw new Error(`no such choice in ${choices(s).map(x => x.id).join(' ')}`);
  const r = step(s, c.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
/** A hand-made merc: a founder's copy with these traits (race, gender, background, then the rest) and id. */
function unit(s: GameState, id: string, race: string, gender: string, background: string, rest: string[], o: Partial<Merc> = {}): Merc {
  const m = clone(s.roster.mercs[0]!);
  const kind = (n: string): Trait['kind'] => (P.relations.looks[n] != null ? 'body' : 'personality');
  return { ...m, id, name: `${id.toUpperCase()} Holt`, joined: 1, orientation: 'Straight', moodlets: [], ...o,
    traits: [{ kind: 'race', name: race }, { kind: 'gender', name: gender }, { kind: 'background', name: background }, ...rest.map(n => ({ kind: kind(n), name: n }))] };
}
/** Seed 7 with these mercs only (and an empty relations state). */
function company(...ms: ((s: GameState) => Merc)[]): GameState {
  const s = newGame({ seed: 7 });
  s.roster.mercs = ms.map(f => f(s));
  s.relations = { pairs: {}, kin: {}, kinNext: 1, brokeUp: {}, week: [], notices: [] };
  return s;
}
const pair = (s: GameState, a: string, b: string, p: Partial<PairState>): PairState => {
  const [x, y] = a < b ? [a, b] : [b, a];
  return (s.relations!.pairs[pairKey(a, b)] = { a: x, b: y, ops: [], status: 0, ...p });
};

describe('D-1123 chemistry: traits, statuses and the spark', () => {
  it('+3 a shared trait, −3 an opposite pair, +1 same background and race; the spark two hashed dice; held to ±10', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', ['Kind', 'Brave', 'Honest']), s => unit(s, 'b', 'elf', 'man', 'Monk', ['Kind', 'Craven']), s => unit(s, 'c', 'orc', 'man', 'Thief', ['Cruel', 'Deceitful']));
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    const ab = chemParts(s, a, b), ac = chemParts(s, a, c);
    expect({ ...ab, spark: spark(s, 'a', 'b') }).toEqual({ total: 2, shared: ['Kind'], clash: ['Brave / Craven'], background: true, race: true, kin: false, couple: false, exes: false, spark: 0 });
    expect({ ...ac, spark: spark(s, 'a', 'c') }).toEqual({ total: -6, shared: [], clash: ['Kind / Cruel', 'Honest / Deceitful'], background: false, race: false, kin: false, couple: false, exes: false, spark: 0 });
    // 3 + (−3) + 1 + 1 + spark 0 = 2; −3 −3 + spark 0 = −6; the spark is the same both ways and 2d6 − 7
    expect(spark(s, 'b', 'a')).toBe(spark(s, 'a', 'b'));
    const sparks = Array.from({ length: 400 }, (_, i) => spark(s, `x${i}`, 'y'));
    expect([Math.min(...sparks), Math.max(...sparks), sparks.filter(x => x === 0).length]).toEqual([-5, 5, 79]); // ±0 the most common (1 in 6)
    // statuses touch chemistry: lovers +1, exes −2
    pair(s, 'a', 'b', { romance: 'lovers' });
    expect(chemistry(s, a, b)).toBe(3);
    pair(s, 'a', 'b', { romance: 'exLovers' });
    expect(chemistry(s, a, b)).toBe(0);
  });

  it('the good chance is 60% + 3% × chemistry', () => {
    expect([10, 5, 0, -5, -10].map(goodChance).map(x => Math.round(x * 100))).toEqual([90, 75, 60, 45, 30]);
  });

  it('orientation is hashed at the real-life rates (about 90 / 5 / 4 / 1) and decides attraction', () => {
    const n: Record<string, number> = {};
    for (let i = 0; i < 4000; i++) { const o = rollOrientation(7, `m${i}`); n[o] = (n[o] ?? 0) + 1; }
    expect(n).toEqual({ Straight: 3600, Bisexual: 209, Gay: 144, Asexual: 47 });
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []), s => unit(s, 'c', 'elf', 'woman', 'Monk', [], { orientation: 'Gay' }));
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    expect([attracted(a, b), attracted(a, c), attracted(c, a), attracted(c, b)]).toEqual([true, false, true, false]);
  });
});

describe('D-1123 opinion: a fixed part and fading opinion moodlets', () => {
  it('looks count where the other is attracted; Kind +5 and Cruel −5 with everyone; family and romance add their part', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', ['Very Beautiful', 'Kind']), s => unit(s, 'b', 'elf', 'man', 'Thief', ['Ugly']), s => unit(s, 'c', 'elf', 'woman', 'Thief', ['Cruel']));
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    expect(fixedOpinion(s, a, b)).toBe(20 - 10 + 5); // b is drawn to her (+20), she to an Ugly man (−10), her Kind +5
    expect(fixedOpinion(s, a, c)).toBe(5 - 5);       // no attraction between two straight women
    pair(s, 'a', 'b', { romance: 'married' });
    expect(fixedOpinion(s, a, b)).toBe(15 + 30);
  });

  it('each interaction is ±6 fading evenly to 0 over 24 weeks; a pair meeting every week settles at its gain × 12.5', () => {
    const p: PairState = { a: 'a', b: 'b', ops: [[1, 6]], status: 0 };
    expect([1, 7, 13, 24, 25].map(w => opinionMoodlets(p, w))).toEqual([6, 4.5, 3, 0.25, 0]);
    const weekly: PairState = { a: 'a', b: 'b', ops: Array.from({ length: 40 }, (_, i) => [i + 1, 6] as [number, number]), status: 0 };
    expect(opinionMoodlets(weekly, 40)).toBe(75);
    // opinion is the sum, held to ±100
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', ['Kind']), s => unit(s, 'b', 'elf', 'man', 'Monk', ['Kind']));
    s.week = 40;
    pair(s, 'a', 'b', { ops: weekly.ops, romance: 'lovers' });
    expect(opinion(s, s.roster.mercs[0]!, s.roster.mercs[1]!)).toBe(100);
  });

  it('statuses at 20 / 40 / 70 and −20 / −60, each lost 10 under the threshold that gave it', () => {
    expect([0, 19.9, 20, 40, 69.9, 70].map(op => nextStatus(op, 0))).toEqual([0, 0, 1, 2, 2, 3]);
    expect([61, 59.9, 30.1, 29.9, 10, 9.9].map(op => nextStatus(op, 3))).toEqual([3, 2, 2, 1, 1, 0]);
    expect([-19.9, -20, -59.9, -60].map(op => nextStatus(op, 0))).toEqual([0, -1, -1, -2]);
    expect([-51, -49.9, -10.1, -9.9].map(op => nextStatus(op, -2))).toEqual([-2, -1, -1, 0]);
    expect(nextStatus(25, -1)).toBe(1); // a rivalry turned straight into friendship
  });
});

describe('D-1123 romance: its gates and the no-loop guards', () => {
  const two = (a: string[] = [], b: string[] = [], o: Partial<Merc> = {}): GameState =>
    company(s => unit(s, 'a', 'elf', 'woman', 'Monk', a), s => unit(s, 'b', 'elf', 'man', 'Monk', b, o));
  it('from Good friend, both single: 10% × the sides (a mismatch ×0.1, Asexual ×0.1, Lustful ×2, Chaste ×¼)', () => {
    let s = two();
    const ab = (x: GameState): number => Math.round(romanceChance(x, x.roster.mercs[0]!, x.roster.mercs[1]!) * 10000) / 10000;
    pair(s, 'a', 'b', { status: 1 });
    expect(ab(s)).toBe(0); // a Friend only
    pair(s, 'a', 'b', { status: 2 });
    expect(ab(s)).toBe(0.1);
    s = two(['Lustful'], ['Chaste']); pair(s, 'a', 'b', { status: 2 });
    expect(ab(s)).toBe(0.05);
    s = two([], [], { orientation: 'Gay' }); pair(s, 'a', 'b', { status: 3 });
    expect(ab(s)).toBe(0.01);
    s = two([], [], { orientation: 'Asexual' }); pair(s, 'a', 'b', { status: 3 });
    expect(ab(s)).toBe(0.01);
  });

  it('never for kin, a third party, 24 weeks after a break-up, or exes who made up once', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []), s => unit(s, 'c', 'elf', 'man', 'Monk', []));
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    s.week = 50;
    pair(s, 'a', 'b', { status: 2 });
    pair(s, 'a', 'c', { status: 2, romance: 'lovers', since: 40 });
    expect(romanceChance(s, a, b)).toBe(0); // a is taken
    pair(s, 'a', 'c', { status: 2, romance: 'exLovers', since: 40 });
    s.relations!.brokeUp = { a: 40, c: 40 };
    expect(romanceChance(s, a, b)).toBe(0); // a broke up 10 weeks ago
    s.week = 64;
    expect(romanceChance(s, a, b)).toBeCloseTo(0.1); // 24 weeks on
    expect(romanceChance(s, a, c)).toBeCloseTo(0.1); // exes may make up
    s.relations!.pairs[pairKey('a', 'c')]!.madeUp = true;
    expect(romanceChance(s, a, c)).toBe(0);           // once
    s.relations!.kin = { a: { id: 'a', parents: ['k1'], unit: true, gender: 'woman' }, b: { id: 'b', parents: ['k1'], unit: true, gender: 'man' }, k1: { id: 'k1', parents: [], unit: false, gender: 'man', name: 'Old Holt' } };
    expect(kinTie(s, 'a', 'b')).toBe('sibling');
    expect(romanceChance(s, a, b)).toBe(0);           // never kin
  });

  it('a break-up: only under the line, never in the first 12 weeks; the traits and marriage set its odds', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', ['Fickle', 'Wrathful']), s => unit(s, 'b', 'elf', 'man', 'Monk', ['Patient']));
    const [a, b] = s.roster.mercs as [Merc, Merc];
    s.week = 30;
    const p = pair(s, 'a', 'b', { status: 2, romance: 'lovers', since: 20, ops: [[30, -6], [30, -6], [30, -6], [30, -6]] }); // 35 − 24 = 11
    expect(Math.round(opinion(s, a, b))).toBe(11);
    expect(breakupChance(s, a, b)).toBe(0);   // 10 weeks in
    p.since = 18;
    expect(breakupChance(s, a, b)).toBeCloseTo(0.1 * 1.5 * 1.5 * (2 / 3)); // 15%
    p.romance = 'married';                    // +30, so 6: above a marriage's line of 0
    expect(breakupChance(s, a, b)).toBe(0);
    p.ops.push([30, -6], [30, -6]);           // −6: under it
    expect(breakupChance(s, a, b)).toBeCloseTo(0.075);
  });
});

describe('D-1123 kin: a fixed 8% on a hire or a captive, one family tree', () => {
  it('the roll hashes by the unit; a hit picks a merc of its race and joins the tree by one branch', () => {
    const s = newGame({ seed: 7 }), race = (m: Merc): string => m.traits.find(t => t.kind === 'race')!.name;
    const hits: string[] = [];
    for (let i = 0; i < 60; i++) {
      const t = clone(s), u = newMerc(t, { id: `h${i}` });
      u.traits = u.traits.map(x => (x.kind === 'race' ? { ...x, name: race(t.roster.mercs[0]!) } : x)); // the founder's race
      u.strand = t.roster.mercs[0]!.strand; // D-1186: and its people (kin are one strand)
      t.roster.mercs.push(u);
      const anchor = joinKin(t, u);
      if (anchor) hits.push(`${u.id} ${u.name}: ${kinWord(t, u.id, anchor)} of ${t.roster.mercs.find(m => m.id === anchor)!.name} / ${blurb(t, anchor, u.id)}`);
    }
    // 5 of 60 (8%); the newcomer takes the family's name unless a unit holds it already
    expect(hits).toEqual([
      // D-1185: the same five units roll kin; their dealt names and genders moved (seed 7's board draws no Resist star)
      // D-1179: two anchor on Sela Thorne, now of the founder's race (newMerc draws no room wants); D-1136: newGame no longer draws the starting buildings' slot Types from s.rng
      'h23 Ulrika Flintshank: grandmother of Garlak Flintshank / grandson of Ulrika Flintshank',
      'h35 Oldriska Coalripper: sister of Bruzzog Coalripper / brother of Oldriska Coalripper',
      'h37 Marjana Flintshank: sister of Garlak Flintshank / brother of Marjana Flintshank',
      'h44 Nella Flintshank: aunt of Garlak Flintshank / nephew of Nella Flintshank',
      'h56 Noomi Coalripper: cousin of Bruzzog Coalripper / cousin of Noomi Coalripper', // D-1186: the same five, the engine's names (the test sets each newcomer's race and strand to the founder's after its name was dealt)
    ]);
  });

  it('every tie is read off the tree both ways, with its opinion; a gone unit stays on it with its fate', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []), s => unit(s, 'c', 'elf', 'man', 'Monk', []), s => unit(s, 'd', 'elf', 'woman', 'Monk', []));
    // k1 + k2 parents of a and k3; b is k3's son; c is b's son; d is k4's daughter, k4 a child of k1
    s.relations!.kin = {
      k1: { id: 'k1', parents: [], unit: false, gender: 'man', name: 'Bran Holt' }, k2: { id: 'k2', parents: [], unit: false, gender: 'woman', name: 'Mira Holt' },
      a: { id: 'a', parents: ['k1', 'k2'], unit: true, gender: 'woman' }, k3: { id: 'k3', parents: ['k1', 'k2'], unit: false, gender: 'man', name: 'Hal Holt' },
      b: { id: 'b', parents: ['k3'], unit: true, gender: 'man' }, c: { id: 'c', parents: ['b'], unit: true, gender: 'man' },
      k4: { id: 'k4', parents: ['k1'], unit: false, gender: 'woman', name: 'Ida Holt' }, d: { id: 'd', parents: ['k4'], unit: true, gender: 'woman' },
    };
    const words = (x: string, y: string): string => `${kinWord(s, x, y)}/${kinWord(s, y, x)}`;
    expect([words('a', 'b'), words('b', 'c'), words('a', 'c'), words('b', 'd'), words('a', 'k1'), words('c', 'k1')])
      .toEqual(['aunt/nephew', 'father/son', 'kin/kin', 'cousin/cousin', 'daughter/father', 'kin/kin']);
    const [a, b] = s.roster.mercs as [Merc, Merc];
    expect([fixedOpinion(s, a, b), fixedOpinion(s, b, s.roster.mercs[2]!)]).toEqual([10, 30]);
    expect(blurb(s, 'a', 'k1')).toBe('daughter of Bran Holt, not in the company');
    s.roster.fallen.push({ id: 'c', name: 'C Holt', week: 3, cause: 'sold', was: 'merc', race: 'elf', art: null, star: 1, joined: 1 });
    s.roster.mercs = s.roster.mercs.filter(m => m.id !== 'c');
    expect(blurb(s, 'b', 'c')).toBe('father of C Holt, sold');
  });

  it('a hire that rolls kin posts Kin found; a captive kept posts Kin in chains and gives the merc its moodlet while held', () => {
    const s = newGame({ seed: 7 }), race = s.roster.mercs[0]!.traits.find(t => t.kind === 'race')!.name;
    const t = clone(s), u = newMerc(t, { id: 'h37' }), c = newMerc(t, { id: 'h56', captive: true });
    for (const x of [u, c]) { x.traits = x.traits.map(y => (y.kind === 'race' ? { ...y, name: race } : y)); x.strand = s.roster.mercs[0]!.strand; } // D-1186: kin are one strand
    t.roster.mercs.push(u);
    t.roster.pens.push(c);
    relationsStep(s, t, [{ t: 'hire', unit: 'h37', text: '' }, { t: 'keep', unit: 'h56', text: '' }]);
    expect(t.relations!.notices.map(n => `${n.kind} ${n.star} ${n.class}: ${n.text}`)).toEqual([
      'kinFound 2 notice: Marjana Flintshank turned out to be kin of Garlak Flintshank (sister).', // D-1186: the engine's names // D-1185: the dealt names moved (no Resist star drawn); D-1179, D-1136 before it
      'kinChains 3 news: Heilrat Flintshank was taken captive, kin of Marjana Flintshank (cousin).', // the anchor drawn from the mercs of its race, the new sister among them
    ]);
    expect(t.chronicle!.slice(-2).map(e => memoryText(t, e))).toEqual(t.relations!.notices.map(n => n.text));
    relationsWeek(t, [], []);
    expect(t.roster.mercs[0]!.moodlets).toEqual([{ kind: 'kinChains', points: -5, week: 1, weeks: 0 }]);
    expect(nextStatus(fixedOpinion(t, t.roster.mercs[0]!, u), 0)).toBe(0); // D-1185: now a sister, still no tie (the dealt traits moved); D-1179: a brother at +20 kin less his manner traits (was a sister, a Friend)
  });
});

describe('D-1123 the Morale moodlets', () => {
  it('a point is 1% of the Morale the level needs, rounded, at least 1; the page table by level', () => {
    const f = P.morale.forLevel;
    expect([7, 10, 14, 18, 21].map(L => [f[L], ...[2, 5, 10, 15].map(p => pointsMorale(p, L))])).toEqual([
      [17, 1, 1, 2, 3], [44, 1, 2, 4, 7], [83, 2, 4, 8, 12], [135, 3, 7, 14, 20], [190, 4, 10, 19, 29], // D-1103 point 711: back to 83 / 135 / 190 at Lv 14 / 18 / 21 (D-1179 had 82 / 131 / 180); D-1139: Lv 7 asks 17 (five T1 goods of seven), Lv 10 44 (were 21, 45); D-1133: the thresholds less the leeway, 1 at every level (balance.md R34)
    ]);
    expect([pointsMorale(-2, 3), pointsMorale(-15, 1), pointsMorale(0, 10)]).toEqual([-1, -1, 0]);
  });
  it('D-1133 (D-1103 point 516): Beside a rival is a fixed −1 Morale at every level; With a friend still reads its points', () => {
    const m = newGame({ seed: 7 }).roster.mercs[0]!;
    giveMoodlet(m, 'rival', 5);
    giveMoodlet(m, 'friend', 5);
    const at = (L: number) => { m.level = L; return moodletRows(m, 5).map(r => [r.kind, r.morale]); };
    expect([1, 7, 14, 19, 21].map(at)).toEqual([1, 7, 14, 19, 21].map(L => [['rival', -1], ['friend', pointsMorale(2, L)]]));
    expect([pointsMorale(2, 14), pointsMorale(2, 21)]).toEqual([2, 4]); // the friend's 2 points grow with the level; the rival's 1 does not
    expect(moodletRows(m, 6)).toEqual([]); // both last the week they are given
  });
  it('fades evenly week by week; "while" ones hold; each kind counted once', () => {
    const md = { kind: 'married', points: 20, week: 10, weeks: 24 };
    expect([10, 22, 33, 34].map(w => moodletPoints(md, w))).toEqual([20, 10, 20 / 24, 0]);
    expect(moodletPoints({ kind: 'kinChains', points: -5, week: 1, weeks: 0 }, 99)).toBe(-5);
    const s = newGame({ seed: 7 }), m = s.roster.mercs[0]!;
    m.level = 10;
    giveMoodlet(m, 'friendGone', 5);
    giveMoodlet(m, 'friendGone', 6); // a second friend gone: the same kind, counted once
    giveMoodlet(m, 'married', 6);
    expect(m.moodlets).toEqual([{ kind: 'friendGone', points: -5, week: 6, weeks: 12 }, { kind: 'married', points: 20, week: 6, weeks: 24 }]);
    expect(moodletMorale(m, 6)).toBe(-2 + 9);
  });
  it('setMorale adds them: the week resolves with a merc on a 15-point moodlet higher by its Morale', () => {
    let s = go(newGame({ seed: 7 }), c => c.cmd.t === 'skipQuest');
    const plain = go(s, c => c.cmd.t === 'endWeek');
    giveMoodlet(s.roster.mercs[1]!, 'heartbroken', 1);
    s = go(s, c => c.cmd.t === 'endWeek');
    const m = s.roster.mercs[1]!, was = plain.roster.mercs[1]!;
    expect(Math.round((was.morale - m.morale) * 100) / 100).toBe(-pointsMorale(-15, m.level));
  });
});

describe('D-1123 leaving and the slight effects', () => {
  it('a unit gone gives its partner Heartbroken, friends A friend is gone, kin Family is gone, rivals Good riddance', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []), s => unit(s, 'c', 'elf', 'man', 'Monk', []), s => unit(s, 'd', 'elf', 'man', 'Monk', []), s => unit(s, 'e', 'elf', 'man', 'Monk', []));
    pair(s, 'a', 'b', { status: 3, romance: 'married' });
    pair(s, 'a', 'c', { status: 1 });
    pair(s, 'a', 'd', { status: -1 });
    s.relations!.kin = { a: { id: 'a', parents: [], unit: true, gender: 'woman' }, e: { id: 'e', parents: ['a'], unit: true, gender: 'man' } };
    s.roster.mercs = s.roster.mercs.filter(m => m.id !== 'a');
    unitGone(s, 'a', 4);
    expect(Object.fromEntries(s.roster.mercs.map(m => [m.id, (m.moodlets ?? []).map(x => `${x.kind} ${x.points}/${x.weeks}`)]))).toEqual({
      b: ['heartbroken -15/12'], c: ['friendGone -5/12'], d: ['riddance 3/6'], e: ['familyGone -10/12'],
    });
    expect(Object.keys(s.relations!.pairs)).toEqual([]);
  });
  it('a friend along +1% damage, a rival +3%, each kind once', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []), s => unit(s, 'c', 'elf', 'man', 'Monk', []), s => unit(s, 'd', 'elf', 'man', 'Monk', []));
    pair(s, 'a', 'b', { status: 2 });
    pair(s, 'a', 'c', { status: 1 });
    pair(s, 'a', 'd', { status: -1 });
    expect([tieDamage(s, 'a', ['a', 'b', 'c']), tieDamage(s, 'a', ['a', 'b', 'd']), tieDamage(s, 'b', ['a', 'b']), tieDamage(s, 'c', ['c', 'd'])].map(x => Math.round(x * 1000) / 1000)).toEqual([1.01, 1.04, 1.01, 1]);
  });
});

describe('D-1123 a seeded game: the week step', () => {
  // D-1126: seed 2 (seed 7's company, its events redrawn, starved in its first winter: too few left for ties to read)
  // D-1185: seed 9 now (the board draws no Resist star, so seed 2's company moved and died of thirst at weeks 27-29: too few left for a card)
  it('seed 9, the auto-player for 30 weeks: the notices (each naming the interaction that tipped it) and a card\'s Relations', () => {
    let s = newGame({ seed: 9 });
    for (let guard = 0; s.history.length < 30 && guard < 20000; guard++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    const ties = (s.chronicle ?? []).filter(e => e.kind === 'tie').map(e => `${e.week} ${memoryText(s, e)}`);
    // D-1130: the real opening (D-1128's 6.34 / 7.14 / 11.24): the auto-player stocks its first winter (7.2 vegetables at week 9) and the
    // company lives (it emptied by week 15 before; D-1128 had pinned the old opening here). D-1129 (the director's star scheme: Refugees from
    // week 10, the 3★ shapes from 20, the 4½★ from 35; the escape's weight, a debtor's chance, a quest danger's foes on HP only): seed 2's
    // director draws differently from week 3 (no Refugees before week 10), so its company and its ties differ: a rivalry, Quin Crane and Daphne Doukas.
    // D-1131 (the director's calm removed, the Windfall Cart at the row's Merc WP): from its first changed draw the late weeks differ: the
    // rivals bury the hatchet at week 27, a friendship with Cecily Doukas at week 30 (posted that week).
    // D-1132 (the Morale thresholds less one everyday moodlet's leeway): mercs reach Lv 3 a week sooner (Morale 4), so the auto-player's
    // company and its squads differ from week 9: Sigrid Vik joins the ties (friends at week 18, good friends at 25), the hatchet is buried at
    // week 25, and week 30's notice is Pell Fallow's rivalry with Quin Crane
    // D-1076 (the manpower limit follows the Prestige held with everyone home): the company's hires differ, so Lian Zhao and Quin Crane
    // become friends at week 23 and the late notices move
    // D-1138 (the stall sells goods only, any amount, no weekly wares drawn): seed 2's dice move from week 5 (its Market stands from week 4),
    // so its hires and ties differ from week 12: Edda Rook joins the ties, and the late notices move
    // D-1144 (the opening simulation's opening: more stock and gold, 3 rooms at build, the manpower limit +1, the grace pool, the T1 costs in wood
    // (+ clay), the tier step at the peak row): seed 2's company and its squads differ from week 6; Orla Holt joins the ties
    // D-1103 point 623 (the playtest's temporary opening, 13 vegetables / 9 water / 12 wood / 3 clay / 150 gold): seed 2's company and its ties move again
    // D-1103 point 628 (the quest's ±5% roll moves its reward too): seed 2's quest pay moves from its first reward, so its hires, squads and
    // ties differ from week 15: Freya Novak joins the ties, Pell Fallow and Gale Vale fall in love at week 26, and no tie is posted in week 30
    // D-1153 (D-1103 point 635: no random event before week 10, one at most a week; points 637-638, the raid clock at the Prestige of Lv 6):
    // seed 2's company differs from week 3 (its scripted good event gone): Gareth Blackwell joins the ties, a romance at week 29
    // merged D-1153 with point 628 (2026-11-28): re-pinned on the merged tree: Yara Ashford joins the ties, the romance at week 29
    // merged D-1158 (D-1103 point 644: skill XP at the skill's own level, faster far under its level cap) with D-1153 (2026-11-28): re-pinned
    // on the merged tree: seed 2's skills climb faster from week 2, so its squads and hires differ: Hale Fallow and Leif Moroz join the ties,
    // the rivalry comes at week 20 and is buried at 25, the romance stays at week 29; no tie is posted in week 30; m1 holds four ties
    // D-1165 (the half-tier prices, D-1103 point 669's boundary by purchase length: a T1 build 17 gold, was 14; the T1.5 costs in clay, stone
    // and hides): seed 2's buys and company differ from its first purchases: Yara Thorne joins the ties, best friends at 16, the romance stays
    // at week 29, no tie posted in week 30; m1 holds two ties
    // D-1169, D-1170 (the multipliers x1.22 with the reward check at 30%, loot recruits x2.5, the captive buildings at T1): seed 2's quest pay
    // and hires differ from its first reward: Zed Crane joins the ties, two rivalries (weeks 8 and 19), no romance by week 30
    // D-1178 (relic Unknowns from week 1, revealed into relics at once): seed 2's drops, sales and hires differ from its first quests: Cato
    // Ember and Orla Dunmore join the ties, no rivalry, Pell Fallow and Gale Vale fall in love at week 29
    // D-1179 (the Reliquary, the units' relics, the RNG stream without room wants, the paper re-derived): seed 2's company differs from week 1:
    // Vane Ironside and Parisa Bahrami join the ties, a rivalry at week 3 buried at 22, no romance by week 30
    // D-1185 (no Resist star dealt): seed 9, its company whole at week 30: friendships, one drifting apart, good friends at week 29
    // D-1103 points 766-772 (the relic re-paper, the Training Pit and the Broker's Hall at T1 and the paper's purchases after them): seed 9's company moves from week 8; D-1186: the engine's names
    // D-1192 (a building's research and its build are one purchase): the auto-player opens its buildings with their gold in hand, so seed 9's
    // buys and company move from week 2: Bruzga Dreadsmasher joins the ties, Asuro Bansag and Bruzga fall in love at week 30
    // D-1200 (the hold: a building goes only into an open slot, opened for gold): the auto-player pays its slots from week 2, so seed 9's buys
    // and company move: Sylvar Glimmerbower joins the ties, a friendship drifts apart at week 16, no romance by week 30 (nothing posted then)
    // D-1200 (housing as hold slots of 4 beds: 4 at the start, another room 4x a room's price): seed 9's room buys and hires move from
    // week 2: Sylvar Glimmerbower never joins, three ties, a friendship drifts apart at week 17
    // merged D-1212 (Fat and Skinny gone, Tall and Short from the height: the RNG stream moves) with the hold (2026-12-02): re-pinned on the
    // merged tree: Rujiwati Tambunan joins the ties, a friendship drifts apart at week 30
    // D-1219 (the enemy deal's weights, the 36 types): seed 9's quests move from week 1: Orelirion Larkweave and Savka Roslaniec join the
    // ties, Asuro Bansag and Shurka Tarclub drift apart at 13 and become rivals at 17, two friendships drift apart at week 29
    // D-1103 point 911 (the founder is the avatar: no wage, never leaves): seed 9's gold and hires move: Ska Heathbite joins the ties,
    // Savka Roslaniec and Ska become best friends at 28, Shurka and Ska good friends at 30
    // D-1103 point 925 (the easy squad 1 until 5 manpower is filled): seed 9's quests and gold move from week 2: Ska Heathbite never
    // joins the ties; Asuro Bansag and Shurka Tarclub rivals at 6, the hatchet buried at 26
    // D-1103 points 928, 929 (a slot 10 / 20 / 40 g; 200 starting gold, the first Dormitory room at a quarter): seed 9's digs, rooms and
    // hires move: Beruna Windtrail and the Asperup kin join the ties, the hatchet buried at 24
    // D-1103 point 930 (a room's price rises room by room: the second Dormitory room 316 g, was 64; bought from the build menu): seed 9's
    // rooms and hires move: the Asperup kin and the later friendships never come by week 30, three ties
    // D-1103 point 948 (the Hunter's Lodge brings in hides from the start, herbs its upgrade): seed 9's goods and buys move late:
    // Savka Roslaniec and Beruna Windtrail good friends at 26, Shurka Tarclub and Beruna friends at 27
    expect(ties).toEqual([
      "6 Asuro Bansag and Shurka Tarclub became rivals (a bad time at the base).",
      "16 Savka Roslaniec and Beruna Windtrail became friends (a good time at the base).",
      "24 Asuro Bansag and Shurka Tarclub buried the hatchet.",
      "26 Savka Roslaniec and Beruna Windtrail became good friends (a good time at the base).",
      "27 Shurka Tarclub and Beruna Windtrail became friends (a good time at the base).",
    ]);
    expect(s.report!.company ?? []).toEqual([]); // point 925: no tie in week 30, nothing posted
    // the card: m1 holds no tie on the merged tree, so the card read is Shurka Tarclub's
    const shurka = s.roster.mercs.find(m => m.name === 'Shurka Tarclub')!;
    expect(relationsView(s, shurka.id).rows.map(r => `${r.blurb} · ${r.opinion} · ${r.chem} · ${r.last}`)).toEqual([
      "friend of Beruna Windtrail \u00b7 18 \u00b7 2 \u00b7 good at the base (week 27)", // D-1103 point 948: seed 9's ties moved
      "on good terms with Asuro Bansag \u00b7 15 \u00b7 -4 \u00b7 good at the base (week 29)",
      "just met Balash Kabiri \u00b7 6 \u00b7 -2 \u00b7 good at the base (week 28)",
    ]);
  });
  it('seedPairs is silent: a first impression sets the status with no notice', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', ['Very Beautiful']), s => unit(s, 'b', 'elf', 'man', 'Monk', []));
    seedPairs(s, 'b');
    expect([s.relations!.pairs[pairKey('a', 'b')]?.status, s.relations!.notices.length]).toEqual([1, 0]);
  });
});
