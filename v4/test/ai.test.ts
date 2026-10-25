// Step 4: AI text requests and the aiText command (engine side, offline: no model is called here).
import { describe, expect, it } from 'vitest';
import { aiRequests, choices, newGame, step } from '../src/engine/index';
import type { AiRequest, Command, GameState } from '../src/engine/types';
import { flavorMenu, reapplyFoeText } from '../src/engine/text/ai';
import { makeTicket } from '../src/engine/campaign/board';
import { promptFor } from '../src/ai/index';

const camp = (s: GameState) => s.campaign!;
const req = <K extends AiRequest['kind']>(s: GameState, kind: K): Extract<AiRequest, { kind: K }> => aiRequests(s).find(r => r.kind === kind) as Extract<AiRequest, { kind: K }>;
const ai = (s: GameState, id: string, out: Record<string, unknown> | null): GameState => {
  const r = step(s, { t: 'aiText', id, out } as Command);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const pick = (s: GameState, id: string): GameState => { const c = choices(s).find(x => x.id === id); expect(c, id).toBeTruthy(); return step(s, c!.cmd).state; };

describe('AI text requests (step 4)', () => {
  it('a new campaign asks for every board card and every starter; numbers never reach a request', () => {
    const s = newGame({ seed: 5, mode: 'campaign' });
    const kinds = aiRequests(s).map(r => r.kind);
    expect(kinds.filter(k => k === 'quest')).toHaveLength(3);
    expect(kinds.filter(k => k === 'recruit')).toHaveLength(3);
    for (const r of aiRequests(s)) if (r.kind === 'quest') expect(r.atoms.join(' ')).not.toMatch(/\d/);
    // every prompt renders
    for (const r of aiRequests(s)) { const p = promptFor(r); expect(p.user.length).toBeGreaterThan(50); expect(p.schema).toBeTruthy(); }
  });

  it('a quest card takes good fields and keeps the fallback for bad ones; unknown ids are a quiet no-op', () => {
    let s = newGame({ seed: 5, mode: 'campaign' });
    const r = req(s, 'quest'), q0 = camp(s).board.find(q => q.id === r.quest)!;
    s = ai(s, r.id, { title: 'The 3 Bells', hook: 'The bells ring at night. Make them stop!', emoji: '🔔', image: 'A flooded nave under grey dawn light.' });
    const q = camp(s).board.find(x => x.id === r.quest)!;
    expect(q.text.title).toBe(q0.text.title); // a number in the title: refused
    expect(q.text.hook).toBe('The bells ring at night. Make them stop!');
    expect(q.text.emoji).toBe('🔔');
    expect(q.text.image).toMatch(/nave/);
    expect(aiRequests(s).some(x => x.id === r.id)).toBe(false);
    const again = step(s, { t: 'aiText', id: 'quest:999', out: {} });
    expect(again.events).toEqual([]);
  });

  it('AI text never draws from the game rng: the same commands play the same game with or without it', () => {
    let a = newGame({ seed: 9, mode: 'campaign' }), b = newGame({ seed: 9, mode: 'campaign' });
    for (const r of aiRequests(b)) b = ai(b, r.id, r.kind === 'quest' ? { title: 'Ash Bells', hook: 'Smoke rolls in. Find out why!', emoji: '🔥', image: 'Ash over a dead village at noon.' } : { name: 'Kessa', description: 'Ex-cook. Burned the inn. Now cooks for coin.', image: 'A wiry cook in a scorched apron.', skins: [] });
    for (const id of ['q1', 'fill', 'go']) { a = pick(a, id); b = pick(b, id); }
    expect(b.rng).toEqual(a.rng);
  });

  it('the run call: lines, ticket lines, foe names and a flavor pick from the menu; off-menu picks and {m}-less results are refused', () => {
    let s = newGame({ seed: 12, mode: 'campaign' });
    for (const id of ['q1', 'fill', 'go']) s = pick(s, id);
    const r = req(s, 'run');
    expect(r.nodes.some(n => n.fight && /^\d+ \w+/.test(n.fight))).toBe(true);
    const f = r.foes.find(x => x.slots.length)!, sl = f.slots[0]!, alt = sl.menu[1]!;
    const out: Record<string, unknown> = { start: '🌧 The squad heads out in the rain.', win: '🏆 Done and dusted.', retreat: 'Back the way they came.', wipe: 'Nobody comes back.' };
    r.nodes.forEach((n, i) => { out[`n${i + 1}`] = n.skill ? { line: '🧱 A wall blocks the way.', pass: '{m} climbs it.', fail: 'Someone slips.' } : { line: 'They charge!' }; });
    r.foes.forEach((x, i) => { out[`f${i + 1}`] = { name: x === f ? 'Mire Biter' : '', ...Object.fromEntries(x.slots.map((y, j) => [`s${j + 1}`, x === f && j === 0 ? alt : 'Nonsense'])) }; });
    s = ai(s, r.id, out);
    const run = camp(s).run!;
    expect(run.lines[0]).toBe('🌧 The squad heads out in the rain.');
    expect(run.text?.win).toBe('Done and dusted.'); // the engine prints its own 🏁
    const check = run.quest.nodes.find(n => n.check)!.check!;
    expect(check.passLine).toBe('{m} climbs it.');
    expect(check.failLine).not.toBe('Someone slips.'); // no {m}: the fallback stays
    const units = Object.values(run.packs).flatMap(p => p.units).filter(u => u.name === 'Mire Biter');
    expect(units.length).toBeGreaterThan(0);
    const a = units[0]!.abilities.find(x => x.id === sl.ability)!;
    const want = ['Bleed', 'Burn', 'Poison'].includes(alt) ? { Bleed: 'Physical', Burn: 'Fire', Poison: 'Chaos' }[alt] : alt;
    expect(a.hit!.type).toBe(want);
    // a pack rebuilt later (a failed check's +1★) takes the AI name and pick of its design
    expect(run.text?.foes?.[f.key]?.name).toBe('Mire Biter');
    const k0 = Number(Object.keys(run.packs).find(k => run.packs[Number(k)]!.units.some(u => u.name === 'Mire Biter')));
    const fresh = JSON.parse(JSON.stringify(run.packs[k0])) as typeof run.packs[number];
    for (const u of fresh.units) if (u.name === 'Mire Biter') { u.name = f.key; for (const x of u.abilities) if (x.id === sl.ability) x.hit!.type = 'Physical'; }
    const run2 = { ...run, packs: { ...run.packs, [k0]: fresh } };
    reapplyFoeText(run2, k0);
    const back = fresh.units.find(u => u.name === 'Mire Biter')!;
    expect(back.abilities.find(x => x.id === sl.ability)!.hit!.type).toBe(want);
    const fightNode = run.quest.nodes.findIndex(n => n.kind === 'fight');
    s = pick(s, 'go');
    if (fightNode === 0) expect(camp(s).run!.quest.nodes[0]!.line).toMatch(/They charge!.*⚔ \d+ /);
  });

  it('flavor menus only swap what costs the same: a plain typed hit picks a type; type-bound cards get none', () => {
    const plain = { id: 'x', name: 'Bash', skill: 'S', from: [1], target: { side: 'foe' }, hit: { power: 1, type: 'Physical' }, effects: [] } as never;
    expect(flavorMenu(plain)).toEqual(['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos']);
    const bleed = { ...(plain as object), effects: [{ k: 'stack', stack: 'bleed' }] } as never;
    expect(flavorMenu(bleed)).toEqual(['Bleed', 'Burn', 'Poison']);
    const chill = { ...(plain as object), hit: { power: 1, type: 'Frost' }, effects: [{ k: 'stack', stack: 'chilled' }] } as never;
    expect(flavorMenu(chill)).toBeNull();
  });

  it('a recruit: valid AI skill picks rebuild it on those skills (same stats and traits); bad picks keep the engine skills', () => {
    const fresh = (): GameState => {
      const s = newGame({ seed: 21, mode: 'campaign' }), k = camp(s);
      k.tickets = [makeTicket(s.rng, 'recruit', 1, 1, 'Crypt')];
      k.phase = 'shop'; k.open = 'Recruiting Hall';
      return pick(s, 'p1');
    };
    let s = fresh();
    const r = aiRequests(s).find(x => x.kind === 'recruit' && !x.fixed) as Extract<AiRequest, { kind: 'recruit' }>, u0 = camp(s).pending![0]!.unit!;
    expect(r.fixed).toBe(false);
    // choose different picks than the engine's, legal by D-0114
    const battle = [r.weapon ?? r.picks.battle[0]!, r.deal.battle.find(b => !r.picks.battle.includes(b) && b !== r.weapon && !['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing', 'Beast Blood', 'Ancient Blood'].includes(b))!];
    const rest = r.deal.battle.filter(b => !battle.includes(b) && !['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing'].includes(b) && !['Beast Blood', 'Ancient Blood'].includes(b));
    const skills = { battle, lv3: rest.slice(0, 3), checks: r.deal.check.slice(-2), lv5: r.deal.check.slice(0, 3) };
    const s2 = ai(s, r.id, { name: 'Oda', description: 'Ex-monk. Lost a bet. Now fights for coin.', image: 'A lean monk in a torn robe.', skills, skins: [{ skill: battle[0], name: 'Hooks' }] });
    const u = camp(s2).pending![0]!.unit!;
    expect(u.name).toBe('Oda');
    expect(Object.keys(u.skills!).sort()).toEqual([...battle].sort());
    expect(Object.keys(u.career!.checks).sort()).toEqual([...skills.checks].sort());
    expect(u.career!.info.lv3Offer).toEqual(skills.lv3);
    expect(u.career!.stats0).toEqual(u0.career!.stats0);
    expect(u.career!.info.traits).toEqual(u0.career!.info.traits);
    expect(u.career!.skins?.[battle[0]!]).toBe('Hooks');
    // two weapon-less magic-less starting skills: refused, the engine's picks stay, the name still lands
    s = fresh();
    const bad = ai(s, r.id, { name: 'Oda', description: 'Ex-monk. Lost a bet. Now fights for coin.', image: 'A lean monk in a torn robe.', skills: { ...skills, battle: rest.slice(0, 2) }, skins: [] });
    const ub = camp(bad).pending![0]!.unit!;
    expect(ub.name).toBe('Oda');
    expect(Object.keys(ub.skills!).sort()).toEqual([...r.picks.battle].sort());
  });

  it('a material takes the AI traits only from its deal and at its count; requests go when their artifact goes', () => {
    let s = newGame({ seed: 3, mode: 'campaign' });
    const k = camp(s);
    k.tickets = [makeTicket(s.rng, 'material', 1, 2, 'Mine')];
    k.phase = 'shop'; k.open = 'Mine'; // D-0216: material tickets are pulled at the Mine
    s = pick(s, 'p1');
    const r = req(s, 'material');
    expect(r.deal).toHaveLength(r.count + 2);
    const wrong = ai(s, r.id, { traits: r.deal.slice(0, r.count + 1), name: 'Glowsteel' });
    expect(camp(wrong).pending!.at(-1)!.material!.name).not.toBe('Glowsteel');
    const good = ai(s, r.id, { traits: r.deal.slice(-r.count), name: 'Glowsteel' });
    const m = camp(good).pending!.at(-1)!.material!;
    expect(m.name).toBe('Glowsteel');
    expect(m.traits).toEqual(r.deal.slice(-r.count));
    // dismissing the pull drops its request
    const p = choices(s).find(c => c.cmd.t === 'dismiss');
    if (p) expect(aiRequests(step(s, p.cmd).state).some(x => x.id === r.id)).toBe(false);
  });
});
