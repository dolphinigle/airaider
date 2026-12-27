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
      // D-1237: the same five; their names moved and all five anchor on Garlak Flintshank (newMerc deals no wanted Type)
      'h23 Vespasia Flintshank: grandmother of Garlak Flintshank / grandson of Vespasia Flintshank',
      'h35 Pherenike Flintshank: sister of Garlak Flintshank / brother of Pherenike Flintshank',
      'h37 Mucia Flintshank: sister of Garlak Flintshank / brother of Mucia Flintshank',
      'h44 Pacuvia Flintshank: aunt of Garlak Flintshank / nephew of Pacuvia Flintshank',
      'h56 Katharine Flintshank: cousin of Garlak Flintshank / cousin of Katharine Flintshank', // 2026-12-20: the main-skill attribute tiebreak moved the stream (genders); D-1186: the same five, the engine's names (the test sets each newcomer's race and strand to the founder's after its name was dealt)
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
      'kinFound 2 notice: Mucia Flintshank turned out to be kin of Garlak Flintshank (sister).', // 2026-12-20: the main-skill attribute tiebreak moved the stream; D-1237: the names moved (no wanted Type drawn); D-1186: the engine's names // D-1185: the dealt names moved (no Resist star drawn); D-1179, D-1136 before it
      'kinChains 3 news: Ghornad Flintshank was taken captive, kin of Mucia Flintshank (cousin).', // the anchor drawn from the mercs of its race, the new sister among them
    ]);
    expect(t.chronicle!.slice(-2).map(e => memoryText(t, e))).toEqual(t.relations!.notices.map(n => n.text));
    relationsWeek(t, [], []);
    expect(t.roster.mercs[0]!.moodlets).toEqual([{ kind: 'kinChains', points: -5, week: 1, weeks: 0 }]);
    expect(nextStatus(fixedOpinion(t, t.roster.mercs[0]!, u), 0)).toBe(1); // D-1237: the dealt traits moved again: a sister and a tie; D-1185: now a sister, still no tie (the dealt traits moved); D-1179: a brother at +20 kin less his manner traits (was a sister, a Friend)
  });
});

describe('D-1123 the Morale moodlets', () => {
  it('a point is 1% of the Morale the level needs, rounded, at least 1; the page table by level', () => {
    const f = P.morale.forLevel;
    expect(P.moodlets.pointShare).toBe(0.01); // a point is 1% of the level's Morale
    const rule = (p: number, L: number): number => Math.max(1, Math.round(p * P.moodlets.pointShare * f[L]!));
    expect([7, 10, 14, 18, 21].map(L => [f[L], ...[2, 5, 10, 15].map(p => pointsMorale(p, L))])).toEqual([7, 10, 14, 18, 21].map(L => [f[L], ...[2, 5, 10, 15].map(p => rule(p, L))]));
    // D-1103 point 977: forLevel re-applied from the paper, 84 / 137 / 193 at Lv 14 / 18 / 21 (point 711 had 83 / 135 / 190; D-1179 82 / 131 / 180);
    // D-1139: Lv 7 asks 17 (five T1 goods of seven), Lv 10 44 (were 21, 45); D-1133: the thresholds less the leeway, 1 at every level (balance.md R34);
    // D-1103 points 1348-1350: one goods size (2 Morale), Lv 7 asks ten of the 14 T1 goods, 20; Lv 10 38 (were 17, 44)
    expect([7, 10].map(L => [f[L], ...[2, 5, 10, 15].map(p => pointsMorale(p, L))])).toEqual([[19, 1, 1, 2, 3], [38, 1, 2, 4, 6]]); // D-1103 point 2874: Lv 7 19 (an item is 1.9 Morale)
    expect([pointsMorale(-2, 3), pointsMorale(-15, 1), pointsMorale(0, 10)]).toEqual([-1, -1, 0]);
  });
  it('D-1133 (D-1103 point 516): Beside a rival is a fixed −1 Morale at every level; With a friend still reads its points', () => {
    const m = newGame({ seed: 7 }).roster.mercs[0]!;
    giveMoodlet(m, 'rival', 5);
    giveMoodlet(m, 'friend', 5);
    const at = (L: number) => { m.level = L; return moodletRows(m, 5).map(r => [r.kind, r.morale]); };
    expect([1, 7, 14, 19, 21].map(at)).toEqual([1, 7, 14, 19, 21].map(L => [['rival', -1], ['friend', pointsMorale(2, L)]]));
    expect([pointsMorale(2, 14), pointsMorale(2, 21)]).toEqual([1, 3]); // D-1103 point 2874: Lv 21 asks 172 (was 181: 4); the friend's 2 points grow with the level; the rival's 1 does not (D-1103 point 1348's thresholds: Lv 14 68, was 2 at 83)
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
    expect(moodletMorale(m, 6)).toBe(-2 + 8); // Lv 10 asks 38 Morale (D-1103 points 1348-1350; was 44, -2 + 9)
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

describe('D-1123 relationships in the week step', () => {
  it('posts friendship changes with their reasons and shows them in the report and on a card', () => {
    const week = 26; // Seed 7's relationship dice give each of the three near-threshold pairs a good time at the base.
    let s = company(...['a', 'b', 'c', 'd'].map(id => (s: GameState) => unit(s, id, 'elf', 'man', 'Monk', ['Kind'], { joined: week - 7 })));
    s.week = week;
    s.chronicle = [];
    const goodAt = (...weeks: number[]): PairState['ops'] => weeks.map(w => [w, 6]);
    pair(s, 'a', 'b', { status: 1, ops: goodAt(21, 22, 23, 24, 25) }); // opinion 36.25 before the week, just short of Good friend
    pair(s, 'b', 'c', { ops: goodAt(25) }); // 15.75, just short of Friend
    pair(s, 'c', 'd', { status: 2, ops: goodAt(20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25) }); // 67, just short of Best friend
    pair(s, 'a', 'c', { ops: [[23, -6], [24, -6], [25, -6]], last: { week: 25, a: 'a', b: 'c', good: false, where: 'base' } });
    pair(s, 'a', 'd', { ops: [[23, -6], [24, 6]], last: { week: 24, a: 'a', b: 'd', good: true, where: 'building', at: 'Work Yard' } });

    s = go(s, c => c.cmd.t === 'skipQuest');
    s = go(s, c => c.cmd.t === 'endWeek');

    const reason = 'a good time at the base';
    const notices = [
      { kind: 'goodFriend', people: ['a', 'b'], star: 2.5, rarity: 3, badge: '★★½', text: 'A Holt and B Holt became good friends' },
      { kind: 'friend', people: ['b', 'c'], star: 2, rarity: 2, badge: '★★', text: 'B Holt and C Holt became friends' },
      { kind: 'bestFriend', people: ['c', 'd'], star: 3, rarity: 4, badge: '★★★', text: 'C Holt and D Holt became best friends' },
    ].map(n => ({ ...n, text: `${n.text} (${reason}).` }));
    const posted = s.events?.log?.filter(n => n.id.startsWith('rel.'));
    expect(posted?.map(n => [n.id, n.week, n.paper, n.class, n.star, n.people, n.line])).toEqual(
      notices.map(n => [`rel.${n.kind}`, week, week + 1, 'notice', n.star, n.people, n.text]),
    );
    const ties = s.chronicle?.filter(e => e.kind === 'tie');
    expect(ties?.map(e => [e.week, e.people.map(p => p.id), e.about, e.rarity, memoryText(s, e)])).toEqual(
      notices.map(n => [week, n.people, { ref: n.kind, star: n.star, name: reason }, n.rarity, n.text]),
    );
    expect(s.report!.company).toEqual(notices.map(n => `${n.badge} ${n.text}`));
    expect(relationsView(s, 'a').rows.map(r => [r.blurb, r.opinion, r.chem, r.last])).toEqual([
      ['good friend of B Holt', 42, 5, 'good at the base (week 26)'],
      ['on good terms with D Holt', 10, 9, 'good at the Work Yard (week 24)'],
      ['on bad terms with C Holt', -6, 5, 'bad at the base (week 25)'],
    ]);
  });
  it('seedPairs is silent: a first impression sets the status with no notice', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', ['Very Beautiful']), s => unit(s, 'b', 'elf', 'man', 'Monk', []));
    seedPairs(s, 'b');
    expect([s.relations!.pairs[pairKey('a', 'b')]?.status, s.relations!.notices.length]).toEqual([1, 0]);
  });
});

describe('D-1103 point 1331: family is marked clearly in the relations panel', () => {
  it("a family row carries the other's kin word (the badge's) and the text view marks it [family], family first", async () => {
    const { relationsView } = await import('../src/engine');
    const { relationLines } = await import('../src/cli/screens/relations');
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []), s => unit(s, 'c', 'elf', 'man', 'Monk', []));
    s.relations!.kin = { k1: { id: 'k1', parents: [], unit: false, gender: 'man', name: 'Bran Holt' }, a: { id: 'a', parents: ['k1'], unit: true, gender: 'woman' }, b: { id: 'b', parents: ['k1'], unit: true, gender: 'man' } };
    const v = relationsView(s, 'a'), dad = v.rows.find(r => r.id === 'k1')!, bro = v.rows.find(r => r.id === 'b')!;
    expect([dad.family, dad.kin, bro.kin]).toEqual(['daughter', 'father', 'brother']);
    expect(v.rows.find(r => r.id === 'c')?.kin ?? null).toBeNull();
    const lines = relationLines(s, 'a').slice(1), fam = lines.filter(l => l.includes('[family]'));
    expect(fam).toHaveLength(2);
    expect(lines.slice(0, 2)).toEqual(fam);
  });
});

describe('D-1103 point 1426: thralls meet, tie and pair up with anyone (one pool); no thrall-thrall romance', () => {
  const thrall = (s: GameState, id: string, gender: string): Merc => ({ ...unit(s, id, 'elf', gender, 'Monk', []), thrall: true, disposition: 'Longing' });
  it('the week\'s meetings take mercs and thralls alike: over 30 weeks a merc-thrall and a thrall-thrall pair both meet', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []), s => unit(s, 'b', 'elf', 'man', 'Monk', []));
    s.roster.thralls = [thrall(s, 't1', 'man'), thrall(s, 't2', 'woman')];
    const kinds = new Set<string>();
    for (let w = 1; w <= 30; w++) {
      s.week = w;
      relationsWeek(s, [], []);
      for (const i of s.relations!.week) kinds.add([i.a, i.b].map(id => (id.startsWith('t') ? 't' : 'm')).sort().join(''));
    }
    expect(kinds.has('mt')).toBe(true);
    expect(kinds.has('tt')).toBe(true);
  });
  it('romance: merc-thrall may, thrall-thrall never', () => {
    const s = company(s => unit(s, 'a', 'elf', 'woman', 'Monk', []));
    s.roster.thralls = [thrall(s, 't1', 'man'), thrall(s, 't2', 'woman')];
    const [a] = s.roster.mercs as [Merc], [t1, t2] = s.roster.thralls as [Merc, Merc];
    pair(s, 'a', 't1', { status: 2 });
    pair(s, 't1', 't2', { status: 2 });
    expect(romanceChance(s, a, t1)).toBeGreaterThan(0);
    expect(romanceChance(s, t1, t2)).toBe(0);
  });
});
