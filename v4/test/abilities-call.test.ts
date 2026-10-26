// D-0279: a battle skill's deal at recruitment, one abilities call per battle skill, and the engine's checks and fixes (offline: no model).
import { describe, expect, it } from 'vitest';
import { aiRequests, choices, newGame, step } from '../src/engine/index';
import { seedRng } from '../src/engine/rng';
import type { AiDealt, AiRequest, Command, GameState, Rank, Unit } from '../src/engine/types';
import { ABILITY_DEAL, ABILITY_LEVELS, generateMerc, isWM, type PrerolledAbility } from '../src/engine/data/mercgen';
import { ABILITIES, SKILL_ABILITIES, ability, isZeroCdAttack } from '../src/engine/data/abilities';
import { applyMods, fitMods, modsFitting } from '../src/engine/data/abilityMods';
import { abilitiesRequest, auditAi, fixAbilityPicks } from '../src/engine/text/ai';
import { plainAbility } from '../src/engine/text/plain-ability';
import { makeTicket } from '../src/engine/campaign/board';
import { actsFront, xpToNext } from '../src/engine/campaign/career';
import { promptFor } from '../src/ai/index';

type AbReq = Extract<AiRequest, { kind: 'abilities' }>;
const doCmd = (s: GameState, cmd: Command): GameState => { const r = step(s, cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const zc = (id: string): boolean => isZeroCdAttack(ability(id));
const abReqs = (s: GameState): AbReq[] => aiRequests(s).filter((r): r is AbReq => r.kind === 'abilities');
/** a recruit pulled in the shop, and its recruit call answered (names only: the engine's skills stand) */
function hired(seed = 21, ticketLevel = 1): { s: GameState; u: Unit } {
  let s = newGame({ seed, mode: 'campaign' });
  const k = s.campaign!;
  k.ai = [];
  k.tickets = [makeTicket(s.rng, 'recruit', 1, ticketLevel, 'Crypt')];
  k.phase = 'shop'; k.open = 'Recruiting Hall';
  s = doCmd(s, choices(s).find(c => c.id === 'p1')!.cmd);
  const r = aiRequests(s).find(x => x.kind === 'recruit')!;
  s = doCmd(s, { t: 'aiText', id: r.id, out: { name: 'Oda', description: 'Ex-monk. Lost a bet. Now fights for coin.', image: 'A lean monk in a torn robe.', skins: [] } });
  return { s, u: s.campaign!.pending!.at(-1)!.unit! };
}
/** an answer that takes the first `n` dealt moves (a weapon or magic skill's 0-cd attack first) with exactly their mods and distinct names */
function goodAnswer(r: AbReq, n = 6): { picks: { move: string; mods: string[]; name: string }[] } {
  const lead = r.deal.find(d => zc(d.id) && reachesHome(d.id, r.home));
  const order = isWM(r.core) && lead ? [lead, ...r.deal.filter(d => d !== lead)] : r.deal;
  const words = ['Iron', 'Ash', 'Crow', 'Salt', 'Thorn', 'Ember', 'Gale', 'Moss'];
  return { picks: order.slice(0, n).map((d, i) => ({ move: d.base, mods: d.offer.slice(0, d.take), name: `${words[i]} bite` })) };
}
const front = (id: string): boolean => ability(id).from.some(x => x <= 2);
const reachesHome = (id: string, home?: Rank[]): boolean => !home?.length || (ability(id).from.some(x => home.includes(x)) && (!home.some(x => x <= 2) || front(id)));
const dealt = (id: string, take = 0, offer: string[] = []): AiDealt => ({ id, base: ability(id).name, line: plainAbility(ability(id)), take, offer });
const synth = (core: string, deal: AiDealt[]): AbReq => ({ id: `abilities:x:${core}`, kind: 'abilities', merc: 'x', name: 'Oda', who: 'orc woman, ex-monk.', skill: core, core, deal });

describe('the deal at recruitment (D-0279)', () => {
  it('is fixed by the seed: 12 of the skill\'s bases, each with its count and an offer of fitting mods; the engine picks 6 from it', () => {
    const a = generateMerc(seedRng(42), { id: 'm1', offers: true }).info, b = generateMerc(seedRng(42), { id: 'm1', offers: true }).info;
    const c = generateMerc(seedRng(43), { id: 'm1', offers: true }).info;
    expect(a.battle.map(k => k.deal)).toEqual(b.battle.map(k => k.deal));
    expect(a.lv3Rolled!.map(k => k.deal)).toEqual(b.lv3Rolled!.map(k => k.deal));
    expect(JSON.stringify([a.battle, a.lv3Rolled])).not.toBe(JSON.stringify([c.battle, c.lv3Rolled]));
    for (const k of [...a.battle, ...a.lv3Rolled!, ...c.battle, ...c.lv3Rolled!]) {
      const ids = k.deal!.map(d => d.id);
      expect(ids).toHaveLength(ABILITY_DEAL);
      expect(new Set(ids).size).toBe(ids.length);
      for (const d of k.deal!) {
        expect(SKILL_ABILITIES[k.name]).toContain(d.id);
        expect(d.take).toBeLessThanOrEqual(d.offer.length);
        expect(d.offer.length).toBeLessThanOrEqual(d.take + 3);
        const fit = modsFitting(ability(d.id)).map(m => m.name);
        for (const m of d.offer) expect(fit).toContain(m);
        expect(fitMods(seedRng(1), ability(d.id), d.offer, d.take, d.offer)).toHaveLength(d.take); // the count asked can be met
      }
      expect(k.abilities!.map(p => p.at)).toEqual(ABILITY_LEVELS);
      for (const p of k.abilities!.slice(isWM(k.name) ? 1 : 0)) expect(ids).toContain(p.id);
      if (isWM(k.name)) { const f = k.abilities![0]!; expect(zc(f.id)).toBe(true); expect(applyMods(ability(f.id), f.mods).cost?.cd ?? 0).toBe(0); }
    }
  });
});

describe('one abilities call per battle skill (D-0279)', () => {
  it('the recruit call is followed by one call per starting battle skill; the prompt lists the deal, mod names only', () => {
    const { s, u } = hired();
    const rs = abReqs(s), starting = u.career!.info.battle.filter(k => k.from === 1).map(k => k.name);
    expect(rs.map(r => r.core).sort()).toEqual([...starting].sort());
    for (const r of rs) {
      expect(r.id).toBe(`abilities:${u.id}:${r.core}`);
      expect(r.name).toBe('Oda');
      expect(r.deal).toHaveLength(ABILITY_DEAL);
      const p = promptFor(r);
      expect(p.user).toMatch(/moves to pick from:/);
      expect(p.user).not.toMatch(/\d%/);
      const pick = (p.schema as { properties: { picks: { minItems: number; items: { properties: { move: { enum: string[] } } } } } }).properties.picks;
      expect(pick.minItems).toBe(6);
      expect(pick.items.properties.move.enum).toEqual(r.deal.map(d => d.base));
    }
  });

  it('a good answer becomes the skill\'s six abilities: picks, mods and names; the merc is rebuilt', () => {
    const { s, u } = hired();
    const r = abReqs(s).find(x => isWM(x.core))!, ans = goodAnswer(r);
    expect(auditAi(r, ans)).toEqual([]);
    const s2 = doCmd(s, { t: 'aiText', id: r.id, out: ans });
    const v = s2.campaign!.pending!.find(p => p.unit?.id === u.id)!.unit!, k = v.career!.info.battle.find(x => x.name === r.core)!;
    expect(k.abilities!.map(p => ability(p.id).name)).toEqual(ans.picks.map(p => p.move));
    expect(k.abilities!.map(p => p.mods)).toEqual(ans.picks.map(p => p.mods));
    expect(k.abilities!.map(p => p.name)).toEqual(ans.picks.map(p => p.name.replace(/\bb/, 'B')));
    expect(k.abilities!.map(p => p.at)).toEqual(ABILITY_LEVELS);
    expect(v.abilities.some(a => a.id === k.abilities![0]!.id && a.name === 'Iron Bite')).toBe(true); // the Lv 1 card, revealed and named
    expect(v.equipped.length).toBeGreaterThan(0);
    expect(abReqs(s2).some(x => x.id === r.id)).toBe(false);
  });

  it('picking the Lv 3 skill asks its call; its revealed cards stay, the answer fills the rest and may name them', () => {
    let s = newGame({ seed: 5, mode: 'campaign' });
    const k = s.campaign!;
    k.phase = 'shop'; k.gold = 1000; k.ai = [];
    const u = k.roster[0]!;
    u.career!.xp = xpToNext(1) + xpToNext(2);
    s = doCmd(s, { t: 'open', place: 'Training Hall' });
    s = doCmd(s, choices(s).find(x => x.cmd.t === 'levelUp')!.cmd);
    const lv3 = choices(s).find(x => x.cmd.t === 'levelUp')!.cmd as Extract<Command, { t: 'levelUp' }>;
    s = doCmd(s, lv3);
    const r = abReqs(s).find(x => x.core === lv3.pick)!;
    expect(r).toBeTruthy();
    const v0 = s.campaign!.roster[0]!, before = v0.career!.info.battle.find(x => x.name === lv3.pick)!.abilities!.slice(0, 2); // skill Lv 2: two revealed
    expect(r.known!.map(x => x.id)).toEqual(before.map(x => x.id));
    const inDeal = before.flatMap(b => r.deal.find(d => d.id === b.id)?.base ?? []);
    if (inDeal.length) expect(promptFor(r).user).toContain(`already knows ${inDeal.join(' and ')}.`);
    const learnedNamed = r.deal.find(d => d.id === before[1]!.id);
    const others = r.deal.filter(d => !before.some(b => b.id === d.id)).slice(0, 5);
    const ans = { picks: [...others, ...(learnedNamed ? [learnedNamed] : [])].slice(0, 6).map((d, i) => ({ move: d.base, mods: d.offer.slice(0, d.take), name: ['Ash Hook', 'Crow Step', 'Salt Cut', 'Thorn Jab', 'Ember Ward', 'Gale Turn'][i]! })) };
    s = doCmd(s, { t: 'aiText', id: r.id, out: ans });
    const after = s.campaign!.roster[0]!.career!.info.battle.find(x => x.name === lv3.pick)!.abilities!;
    expect(after.slice(0, 2).map(p => [p.id, p.mods])).toEqual(before.map(p => [p.id, p.mods]));
    if (learnedNamed) expect(after[1]!.name).toBe('Gale Turn');
    expect(after.slice(2).map(p => p.id)).toEqual(others.slice(0, 4).map(d => d.id));
    expect(after.map(p => p.at)).toEqual(ABILITY_LEVELS);
  });
});

describe('the engine checks and fixes the answer (D-0279)', () => {
  const base = (): AbReq => { const { s } = hired(); return abReqs(s).find(x => isWM(x.core))!; };
  const rng = () => seedRng(7);

  it('extra picks are cut to 6, missing ones filled from the deal, unknown and repeated moves dropped', () => {
    const r = base(), good = goodAnswer(r, 12);
    const extra = fixAbilityPicks(r, good, rng());
    expect(extra.picks.map(p => ability(p.id).name)).toEqual(good.picks.slice(0, 6).map(p => p.move));
    expect(extra.bad).toContain('picks (12 of 6)');
    const few = goodAnswer(r, 3), short = fixAbilityPicks(r, few, rng());
    expect(short.picks).toHaveLength(6);
    expect(new Set(short.picks.map(p => p.id)).size).toBe(6);
    expect(short.picks.slice(0, 3).map(p => ability(p.id).name)).toEqual(few.picks.map(p => p.move));
    for (const p of short.picks) expect(r.deal.map(d => d.id)).toContain(p.id);
    const odd = { picks: [...goodAnswer(r, 5).picks, { move: 'Nope', mods: [], name: 'Bad Move' }, goodAnswer(r, 1).picks[0]!] };
    const f = fixAbilityPicks(r, odd, rng());
    expect(f.bad).toEqual(expect.arrayContaining(['picks.6.move', 'picks.7.move']));
    expect(f.picks).toHaveLength(6);
    expect(new Set(f.picks.map(p => p.id)).size).toBe(6);
    expect(fixAbilityPicks(r, {}, rng()).picks).toHaveLength(6); // no answer at all: a full random pick
  });

  it('each pick takes exactly its count of mods from its own offer; foreign, extra and missing mods are fixed at random; repeated names fall back', () => {
    // the first seeded recruit whose 6 picks include one with mods (the deal moves with the catalog, so the seed is searched, not fixed)
    const withModsIn = (r: AbReq): number => { const g = goodAnswer(r); return g.picks.findIndex((_, i) => r.deal.find(d => d.base === g.picks[i]!.move)!.take > 0); };
    let r = base();
    for (let seed = 22; seed < 80 && withModsIn(r) < 0; seed++) { const x = abReqs(hired(seed).s).find(y => isWM(y.core)); if (x) r = x; }
    const good = goodAnswer(r), withMods = withModsIn(r);
    expect(withMods).toBeGreaterThanOrEqual(0);
    const d = r.deal.find(x => x.base === good.picks[withMods]!.move)!;
    const foreign = r.deal.flatMap(x => x.offer).find(m => !d.offer.includes(m)) ?? 'Vampiric';
    const rep = withMods === 5 ? 4 : 5; // the slot that repeats pick 1's name: never the one with broken mods
    const bad = { picks: good.picks.map((p, i) => (i === withMods ? { ...p, mods: [foreign, ...d.offer] } : i === rep ? { ...p, name: good.picks[0]!.name } : p)) };
    const f = fixAbilityPicks(r, bad, rng());
    const got = f.picks.find(p => p.id === d.id)!;
    expect(got.mods).toHaveLength(d.take);
    for (const m of got.mods) expect(d.offer).toContain(m);
    expect(f.bad).toEqual(expect.arrayContaining([`picks.${d.base}.mods`, `picks.${good.picks[rep]!.move}.name`]));
    expect(f.picks[rep]!.name).toBeUndefined(); // the repeat shows the base name
    for (const [i, p] of f.picks.entries()) { const dd = r.deal.find(x => x.id === p.id)!; expect(p.mods.length, `slot ${i}`).toBeLessThanOrEqual(dd.take); }
    const none = fixAbilityPicks(r, { picks: good.picks.map(p => ({ ...p, mods: [] })) }, rng());
    for (const p of none.picks) expect(p.mods.length).toBe(r.deal.find(x => x.id === p.id)!.take); // too few: filled from the offer (all fit here)
  });

  it('a weapon or magic skill starts on a 0-cd attack: a fitting pick moves first, else one is replaced by a random 0-cd base', () => {
    const r = base(), good = goodAnswer(r), zi = good.picks.findIndex(p => zc(r.deal.find(d => d.base === p.move)!.id));
    const moved = { picks: [...good.picks.slice(zi + 1), ...good.picks.slice(0, zi + 1)] }; // the attack last
    const f = fixAbilityPicks(r, moved, rng());
    expect(zc(f.picks[0]!.id)).toBe(true);
    const first = moved.picks.find(p => zc(r.deal.find(d => d.base === p.move)!.id))!; // the first 0-cd attack in the answer's order moves first
    expect(f.picks.map(p => p.name)).toEqual([first, ...moved.picks.filter(p => p !== first)].slice(0, 6).map(p => p.name.replace(/\bb/, 'B')));
    expect(f.bad).not.toContain('picks (no starting attack)');
    // a deal of supports and cooldown cards plus one 0-cd attack: the AI skips the attack
    const slow = Object.keys(ABILITIES).filter(id => !zc(id) && SKILL_ABILITIES[id.split('|')[0]!]?.includes(id));
    const names = new Set<string>(), six = slow.filter(id => { const n = ability(id).name; if (names.has(n)) return false; names.add(n); return true; }).slice(0, 8);
    const atk = SKILL_ABILITIES['Two-handed']!.find(zc)!;
    const req = synth('Two-handed', [...six.map(id => dealt(id)), dealt(atk)]);
    const g = fixAbilityPicks(req, { picks: six.slice(0, 6).map((id, i) => ({ move: ability(id).name, mods: [], name: ['Ash Hook', 'Crow Step', 'Salt Cut', 'Thorn Jab', 'Ember Ward', 'Gale Turn'][i]! })) }, rng());
    expect(g.picks[0]!.id).toBe(atk);
    expect(g.picks).toHaveLength(6);
    expect(g.bad).toContain('picks (no starting attack)');
    // no 0-cd attack in the deal at all: one from the skill's bases
    const h = fixAbilityPicks(synth('Two-handed', six.map(id => dealt(id))), { picks: six.slice(0, 6).map(id => ({ move: ability(id).name, mods: [], name: 'x' })) }, rng());
    expect(SKILL_ABILITIES['Two-handed']).toContain(h.picks[0]!.id);
    expect(zc(h.picks[0]!.id)).toBe(true);
    // a flex skill keeps the AI's order
    const flex = fixAbilityPicks(synth('Defender', six.map(id => dealt(id))), { picks: six.slice(0, 6).map(id => ({ move: ability(id).name, mods: [], name: 'x' })) }, rng());
    expect(flex.picks.map(p => p.id)).toEqual(six.slice(0, 6));
  });

  it('the starting card keeps the merc\'s ranks (D-0163): a 0-cd attack that cannot reach them is not moved first; a 7th pick counts before the cut', () => {
    const atks = SKILL_ABILITIES.Shooting!.filter(zc), backA = atks.find(id => !front(id))!, frontA = atks.find(front);
    const seen = new Set(atks.map(id => ability(id).name));
    const slow = Object.keys(ABILITIES).filter(id => !zc(id) && SKILL_ABILITIES[id.split('|')[0]!]?.includes(id) && !seen.has(ability(id).name) && !!seen.add(ability(id).name)).slice(0, 6);
    expect(frontA && slow.length === 6).toBe(true);
    const req = { ...synth('Shooting', [dealt(backA), dealt(frontA!), ...slow.map(id => dealt(id))]), home: [1, 2] as Rank[] };
    const nm = ['Ash Hook', 'Crow Step', 'Salt Cut', 'Thorn Jab', 'Ember Ward', 'Gale Turn', 'Moss Bite'];
    const ans = { picks: [backA, ...slow, frontA!].map((id, i) => ({ move: ability(id).name, mods: [], name: nm[i]! })) }; // 7: the front attack last
    const f = fixAbilityPicks(req, ans, rng());
    expect(f.picks[0]!.id).toBe(frontA);
    expect(f.picks.map(p => p.id).slice(1)).toEqual([backA, ...slow.slice(0, 4)]);
    expect(f.bad).not.toContain('picks (no starting attack)');
    // none of the answer reaches: one from the deal that does takes the first slot, the last pick drops
    const g = fixAbilityPicks(req, { picks: ans.picks.slice(0, 6) }, rng());
    expect(g.picks[0]!.id).toBe(frontA);
    expect(g.picks.slice(1).map(p => p.id)).toEqual([backA, ...slow.slice(0, 4)]);
    expect(g.bad).toContain('picks (no starting attack)');
  });

  it('starter squads keep every merc who could strike from the front, whatever the answers put first (D-0163)', () => {
    for (let seed = 1; seed <= 25; seed++) {
      let s = newGame({ seed, mode: 'campaign' });
      for (const r of aiRequests(s).filter(x => x.kind === 'recruit')) s = doCmd(s, { t: 'aiText', id: r.id, out: { name: `Oda${r.merc}`, description: 'Ex-monk. Lost a bet. Now fights for coin.', image: 'A lean monk in a torn robe.', skins: [] } });
      const before = new Map(s.campaign!.roster.map(u => [u.id, actsFront(u)]));
      for (const r of abReqs(s)) {
        const back = r.deal.filter(d => !front(d.id) || !ability(d.id).hit), order = [...back, ...r.deal.filter(d => !back.includes(d))];
        s = doCmd(s, { t: 'aiText', id: r.id, out: { picks: order.slice(0, 6).map((d, i) => ({ move: d.base, mods: d.offer.slice(0, d.take), name: `Gr ${r.core.slice(0, 3)}${'abcdef'[i]}` })) } });
      }
      for (const u of s.campaign!.roster) if (before.get(u.id)) expect(actsFront(u), `seed ${seed} ${u.id}`).toBe(true);
    }
  });

  it('learned abilities keep their slots, bases and mods; the answer fills the rest', () => {
    const r = base(), good = goodAnswer(r);
    const learned: PrerolledAbility[] = [{ id: r.deal.at(-1)!.id, at: 1, mods: [] }];
    const f = fixAbilityPicks(r, good, rng(), learned);
    expect(f.picks[0]).toMatchObject({ id: learned[0]!.id, mods: [], at: 1 });
    expect(f.picks.slice(1).map(p => ability(p.id).name)).toEqual(good.picks.slice(0, 5).map(p => p.move).filter(m => m !== r.deal.at(-1)!.base).slice(0, 5));
  });
});

describe('who has learned what (D-0244)', () => {
  it('a recruit pulled from a higher ticket (banked XP, not hired) has learned nothing: the answer\'s first pick is its first card, named', () => {
    const { s, u } = hired(21, 4);
    expect(u.career!.xp).toBeGreaterThan(0);
    const r = abReqs(s).find(x => isWM(x.core))!, ans = goodAnswer(r);
    expect(r.known).toEqual([]);
    const s2 = doCmd(s, { t: 'aiText', id: r.id, out: ans });
    const k = s2.campaign!.pending!.find(p => p.unit?.id === u.id)!.unit!.career!.info.battle.find(x => x.name === r.core)!;
    expect(ability(k.abilities![0]!.id).name).toBe(ans.picks[0]!.move);
    expect(k.abilities![0]!.name).toBe('Iron Bite');
  });
});

describe('old saves (D-0279)', () => {
  it('an old single abilities request is no request and answering it is a quiet no-op; a skill without a deal asks nothing and keeps its abilities', () => {
    let { s, u } = hired();
    s.campaign!.ai!.push({ id: `abilities:${u.id}`, kind: 'abilities', merc: u.id, name: u.name, who: 'x', moves: [{ id: 'a|b', base: 'b', skill: 'c' }] } as unknown as AiRequest);
    expect(aiRequests(s).some(r => r.id === `abilities:${u.id}`)).toBe(false);
    const r = step(s, { t: 'aiText', id: `abilities:${u.id}`, out: { moves: [{ move: 'b', name: 'Bee' }] } });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.campaign!.ai!.some(x => x.id === `abilities:${u.id}`)).toBe(false);
    // an old merc: no deals
    const k = s.campaign!;
    k.ai = [];
    const v = k.pending!.at(-1)!.unit!, was = JSON.stringify(v.career!.info.battle.map(x => x.abilities));
    for (const x of v.career!.info.battle) delete x.deal;
    for (const x of v.career!.info.battle) abilitiesRequest(k, v, x.name);
    expect(abReqs(s)).toEqual([]);
    expect(JSON.stringify(v.career!.info.battle.map(x => x.abilities))).toBe(was);
    expect(auditAi({ id: 'abilities:old', kind: 'abilities', merc: 'm1', name: 'x', who: 'x', moves: [] } as unknown as AiRequest, {})).toEqual([]);
  });
});
