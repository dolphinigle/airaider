// Stage 6 (D-0323), ui-ai.md "The AI calls": requests, prompts, the field checks and the rng contract. Fake transports only:
// no model is called and no claude process is spawned here (D-0322: tests never use the OpenAI key).
import { forCmd } from './board';
import { describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { P, aiRequests, choices, newGame, step } from '../src/engine/index';
import { renderScreen } from '../src/cli/screen';
import type { AiRequest, Command, GameState, Ticket } from '../src/engine/types';
import { aiCommand, aiCommands, aiLog, callGroups, promptFor, settle } from '../src/ai/index';
import { aiSkill, fromAi } from '../src/ai/prompts/common';
import { claudeArgs, limiter, parseClaudeOutput } from '../src/ai/claude';
import { callCodex, codexArgs, parseCodexOutput } from '../src/ai/codex';
import { PROVIDERS, isProvider } from '../src/ai/providers';
import type { AiPrompt, Transport } from '../src/ai/types';
import { sampleKey, sampleRequests } from '../src/cli/ai';
import { autoPick } from '../src/cli/policy';
import { abilitiesRequest, checkReply } from '../src/engine/text';
import { ELEMENT_STYLE, FOE_ABILITIES, LEDGER, isPassive, quartersPool, typeLabel } from '../src/engine/data';
/** a legal mod pick from an offer: the plain mods first, then one passive and one Element (D-0294, D-1109) */
const legal = (offer: string[], take: number): string[] => [...offer.filter(o => !o.startsWith('to ') && !isPassive(o)), ...offer.filter(isPassive).slice(0, 1), ...offer.filter(o => o.startsWith('to ')).slice(0, 1)].slice(0, take);
import { bestSkill, newMerc, prepareUnit, rollBattleSkill, styleOf, styleTrait } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';
import { questDrops } from '../src/engine/quest/board';

type Sc = { type?: string; enum?: string[]; items?: Sc; maxItems?: number; properties?: Record<string, Sc> };
const NAMES = ['Brann', 'Corla', 'Dessa', 'Edrin', 'Fask', 'Gorm', 'Hilde', 'Ivo', 'Jessa', 'Korrin', 'Lusk', 'Mareth', 'Nyla', 'Osk', 'Pell'];
let nameAt = 0, lastName = '';
const TEXT: Record<string, () => string> = {
  pass: () => '{m} does the job in a few quiet breaths.', fail: () => "{m} slips and the plan falls apart.",
  name: () => (lastName = `${NAMES[nameAt++ % NAMES.length]} Vale`), greeting: () => `I am ${lastName.split(' ')[0]}. I fix what is broken.`, boss: () => 'The Drowned Abbot', title: () => 'Reeds and Bones', hook: () => 'Drive the bone-eaters out of the marsh!',
  weapon: () => 'notched war axe', background: () => 'Eel Trapper', foes: () => ['Mud Crawler', 'Reed Lurker', 'Bog Hound'][nameAt++ % 3]!,
};
/** a fake model: walks the prompt's schema; enums take the first (alt: the last) values; strings by field */
function fakeOut(sc: Sc, key = '', alt = false): unknown {
  if (sc.enum) return alt ? sc.enum[sc.enum.length - 1] : sc.enum[0];
  if (sc.type === 'array') {
    if (key === 'speechExamples') return ['Hey cutie, checking up on me?', 'Keep your head down.'];
    const n = sc.maxItems ?? 1, it = sc.items!;
    // a good answer never pairs Swarm with Single target (they set the foe count, D-0310)
    if (it.enum) return (alt ? [...it.enum].reverse() : it.enum).filter((x, _, all) => !(key === 'mods' && x === 'Single target' && all.includes('Swarm'))).slice(0, n);
    return Array.from({ length: n }, () => fakeOut(it, key, alt));
  }
  if (sc.type === 'object') return Object.fromEntries(Object.entries(sc.properties ?? {}).map(([k, v]) => [k, fakeOut(v, k, alt)]));
  return TEXT[key]?.() ?? 'A cold wind moves through the reeds.';
}
/** D-0721 part 3: an Unknown held now (the Inn's, an event's), its recruit rolled and hidden, its AI call asked; the Unknowns screen open */
const hide = (s: GameState, t: Ticket): GameState => { s.roster.tickets.push(t); prepareUnit(s, t); s.screen = { name: 'unknowns' }; return s; };
const fake = (alt = false): Transport => async p => ({ text: JSON.stringify(fakeOut(p.schema as Sc, '', alt)), tokensIn: 10, tokensOut: 10 });
/** a request's own answer schema (D-1191: a quest card's answer sits under its key in the board's call) */
const schemaOf = (req: AiRequest): Sc => (req.kind === 'quest' ? (promptFor(req).schema as Sc).properties!.q1! : promptFor(req).schema as Sc);
/** the engine's own picks with new text: an answer that changes no play (D-1191: a call's group found by its prompt; each card keeps its picks) */
const sameTransport = (reqs: () => AiRequest[]): Transport => async p => {
  const g = callGroups(reqs()).find(x => promptFor(x).user === p.user)!, out = fakeOut(p.schema as Sc) as Record<string, unknown>;
  const keep = (o: Record<string, unknown>, fb: Record<string, unknown>): void => { for (const k of ['mods', 'checks', 'pair', 'work', 'battle', 'room', 'quarters', 'ability']) if (k in o && fb[k] != null) o[k] = fb[k]; };
  if (g[0]!.kind === 'quest') g.forEach((r, i) => keep(out[`q${i + 1}`] as Record<string, unknown>, r.fallback)); else keep(out, g[0]!.fallback);
  return { text: JSON.stringify(out), tokensIn: 1, tokensOut: 1 };
};

describe('requests and prompts (ui-ai.md)', () => {
  it('a new game asks for every starter and every board quest; one request per artifact', () => {
    const s = newGame({ seed: 4 }), kinds = aiRequests(s).map(r => r.kind);
    expect(kinds.filter(k => k === 'recruit').length).toBe(3);
    expect(kinds.filter(k => k === 'quest').length).toBe(3); // D-0991: three easy cards as built
    expect(new Set(aiRequests(s).map(r => r.id)).size).toBe(aiRequests(s).length);
    for (const q of s.quest.board) expect(q.deal?.mods.length).toBe(0); // R99: easy cards are plain (no counter mod dealt)
    for (const r of aiRequests(s)) if (r.kind === 'quest') { expect(r.mods.n).toBe(0); expect(r.boss).toBe(false); expect(promptFor(r).user).not.toMatch(/^(mods|boss):/m); } // E-0387 section 9: no boss on easy
    for (const m of s.roster.mercs) expect(m.deal).toBeTruthy();
  });

  it('renders one prompt of each kind, short, with no number and a strict schema', () => {
    for (const seed of [1, 2, 3, 7]) {
      const reqs = sampleRequests(seed);
      expect(new Set(reqs.map(sampleKey))).toEqual(new Set(['quest', 'run', 'run-after', 'recruit', 'abilities', 'relic', 'theme', 'report', 'moment'])); // D-1127: the moment of the week (the sample's played week picks one)
      for (const r of reqs) {
        const p: AiPrompt = promptFor(r);
        expect(p.user.replace(/\b[nmq]\d+\b/g, ''), `${r.kind} has a digit`).not.toMatch(/\d/); // node/speaker IDs (n1, m1…) are labels, not game numbers
        expect(p.system.length + p.user.length).toBeLessThan(r.kind === 'recruit' ? 4600 : r.kind === 'run' ? 2350 : 2200); // D-1103 point 1178: +100 for the dealt remark line ("Worth a remark: ..."); point 914: the run's avatar line (its title) takes ~65 more; D-0278: short; D-0594: the recruit call writes nine fields, the greeting among them; D-0619: and lists six archetypes with their meanings; D-0622: and six Persona samples; E-0215 round 5: a Talks cue per archetype and five gold examples
        const walk = (sc: Sc & { required?: string[]; additionalProperties?: boolean }): void => {
          if (sc.type === 'object') { expect(sc.required).toEqual(Object.keys(sc.properties!)); expect(sc.additionalProperties).toBe(false); Object.values(sc.properties!).forEach(walk); }
          if (sc.type === 'array') walk(sc.items!);
        };
        walk(p.schema as Sc);
      }
    }
  });
});

describe('the field checks (ui-ai.md checklist 17)', () => {
  it('D-0339: Persona and Bio land independently, preserve old saves and never change RNG', () => {
    const s = newGame({ seed: 135496 }), m = s.roster.mercs[0]!;
    delete m.persona; // Older saves have only the original backstory field.
    const req = aiRequests(s).find(r => r.kind === 'recruit' && r.ref === m.id)!;
    const persona = 'Genki show-off with a sharp mind';
    const bio = 'A veteran mercenary famous throughout the town for his bravado and skill.';
    const result = step(s, { t: 'aiText', id: req.id, out: { persona, bio } }).state;
    expect(result.roster.mercs[0]).toMatchObject({ persona, backstory: bio });
    expect(result.rng).toEqual(s.rng);
    const badBio = step(s, { t: 'aiText', id: req.id, out: { persona, bio: 'A 4 star veteran.' } }).state;
    expect(badBio.roster.mercs[0]).toMatchObject({ persona, backstory: m.backstory });
    const badPersona = step(s, { t: 'aiText', id: req.id, out: { persona: '<b>Smart</b>', bio } }).state;
    expect(badPersona.roster.mercs[0]!.persona).toBeUndefined();
    expect(badPersona.roster.mercs[0]!.backstory).toBe(bio);
    // D-0619: the archetypes taken land on the merc; a rejected list keeps the first dealt one
    if (req.kind !== 'recruit') throw new Error('recruit');
    const took = [req.archetypes[1]!.name, req.archetypes[4]!.name];
    expect(step(s, { t: 'aiText', id: req.id, out: { archetypes: took } }).state.roster.mercs[0]!.archetypes).toEqual(took);
    expect(step(s, { t: 'aiText', id: req.id, out: { archetypes: ['nobody'] } }).state.roster.mercs[0]!.archetypes).toEqual([req.archetypes[0]!.name]);
  });

  it('D-1103 point 938: Athletics reaches the model as Physical labor, and a pick of it lands as Athletics', () => {
    const rec = sampleRequests(5).find(r => r.kind === 'recruit')!;
    if (rec.kind !== 'recruit') throw new Error('recruit');
    const p = promptFor({ ...rec, work: { deal: ['Athletics', 'Lore'], n: 1 } });
    expect(`${p.system}${p.user}${JSON.stringify(p.schema)}`).not.toContain('Athletics');
    expect(p.user).toContain('Physical labor (hauling');
    expect(fromAi({ work: ['Physical labor'], bio: 'Physical labor' }, p.schema as Sc)).toMatchObject({ work: ['Athletics'], bio: 'Physical labor' });
  });

  it('a good answer passes every field, for every kind', () => {
    for (const r of sampleRequests(5)) expect(checkReply(r, fromAi(fakeOut(schemaOf(r)), schemaOf(r)) as Record<string, unknown>).bad, r.kind).toEqual([]); // D-1103 point 938: as aiCommands hands it on (an AI skill name picked back)
  });

  it('D-1191: the run\'s two requests and a board\'s cards are one call each; its answer cuts back into each request\'s own, a missing card alone falls back', async () => {
    let s = newGame({ seed: 5 });
    const board = aiRequests(s).filter(r => r.kind === 'quest');
    expect(callGroups(aiRequests(s)).filter(g => g[0]!.kind === 'quest')).toEqual([board]);
    for (const cmd of [{ t: 'selectQuest', quest: s.quest.board[0]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
    const groups = callGroups(aiRequests(s)), run = groups.find(g => g[0]!.kind === 'run')!, next = groups.find(g => g[0]!.kind === 'quest')!;
    expect(run.map(r => r.id)).toEqual([`run:${s.quest.board[0]!.id}`, `runAfter:${s.quest.board[0]!.id}`]);
    expect(next.length).toBeGreaterThan(1);
    for (const g of [board, run, next]) {
      const p = promptFor(g);
      expect(p.user.replace(/\b[nmq]\d+\b/g, '')).not.toMatch(/\d/);
      expect(p.system.length + p.user.length).toBeLessThan(g[0]!.kind === 'run' ? 3400 : 3000);
      const cmds = await aiCommands(g, { transport: fake(), provider: 'haiku' });
      expect(cmds.map(c => c.id)).toEqual(g.map(r => r.id));
      cmds.forEach((c, i) => expect(checkReply(g[i]!, c.out!).bad, c.id).toEqual([]));
      expect(aiLog.at(-1)).toMatchObject({ status: 'ok', id: g.map(r => r.id).join(' + ') });
    }
    const two: Transport = async p => { const out = fakeOut(p.schema as Sc) as Record<string, unknown>; delete out.q2; return { text: JSON.stringify(out), tokensIn: 1, tokensOut: 1 }; };
    const cmds = await aiCommands(next, { transport: two, provider: 'haiku' });
    expect(cmds.map(c => c.out === null)).toEqual(next.map((_, i) => i === 1));
    expect(aiLog.at(-1)).toMatchObject({ status: 'partial', rejected: [`${next[1]!.id}.(missing)`] });
  });

  it('a pick off its deal, a digit or markup keeps that field\'s fallback; the rest lands', () => {
    const s = newGame({ seed: 9 }), req = aiRequests(s).find(r => r.kind === 'quest')!;
    if (req.kind !== 'quest') throw new Error('no quest');
    const q0 = s.quest.board.find(q => q.id === req.ref)!;
    const fake = fakeOut(schemaOf(req)) as Record<string, unknown>;
    const out = { ...fake, mods: ['Dragons'], title: 'The 3 Bridges', hook: 'Burn the <b>nest</b>!', boss: 'Old Moss-Back' };
    expect(checkReply(req, out).bad).toEqual(expect.arrayContaining(['title', 'hook']));
    // R99, E-0387 section 9: an easy card asks no mod and no boss, so neither is checked; a hard card's request picks its one counter mod off the deal
    expect(checkReply(req, out).bad).not.toContain('mods');
    expect(checkReply({ ...req, mods: { deal: ['Thorns', 'Ambush'], n: 1 }, boss: true }, out).bad).toEqual(expect.arrayContaining(['mods', 'title', 'hook']));
    expect(checkReply({ ...req, mods: { deal: ['Thorns', 'Ambush'], n: 1 }, boss: true }, { ...out, mods: ['Ambush'] }).ok.mods).toEqual(['Ambush']);
    const after = step(s, { t: 'aiText', id: req.id, out }).state, q = after.quest.board.find(x => x.id === req.ref)!;
    expect([q.mods, q.title, q.hook, q.bossName]).toEqual([q0.mods, q0.title, q0.hook, q0.bossName]); // the fallbacks stand (no boss asked on easy)
    expect(q.foeNames[0]).toBe((fake.foes as string[])[0]);                    // the good field lands
    expect(aiRequests(after).some(r => r.id === req.id)).toBe(false);         // one call per artifact
  });

  it('quest picks land on the card: battle mods, names, drop lines; the check skills stay the engine\'s (D-0721: a card of the week prepared at End week; D-1103 point 155)', () => {
    const easy = P.quest.mult.easy!;
    P.quest.mult.easy = 4 * easy; // D-1019: a week-2 easy card's budget (about 18 gold) holds no Unknown; this test wants a card with a drop
    const tw = P.loot.ticketWeights; P.loot.ticketWeights = { recruit: 0.5, captive: 0.3, relic: 0.2 }; // E-0382: the fitted weights deal unit tickets almost only in boxes; this test wants a ticket on a node
    const games = Array.from({ length: 60 }, (_, i) => [{ t: 'skipQuest' }, { t: 'endWeek' }].reduce((g, c) => step(g, c as Command).state, newGame({ seed: i + 1 })));
    P.quest.mult.easy = easy; P.loot.ticketWeights = tw;
    const prepared = (g: GameState, r: AiRequest): boolean => r.kind === 'quest' && r.drops.length > 0 && !!g.prep?.board.some(q => q.id === r.ref);
    const s = games.find(g => aiRequests(g).some(r => prepared(g, r)))!;
    const req = aiRequests(s).find(r => prepared(s, r))!;
    if (req.kind !== 'quest') throw new Error('no quest with drops');
    expect(req.checks.n).toBe(0);
    const skills0 = s.prep!.board.find(x => x.id === req.ref)!.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : []));
    const out = fakeOut(schemaOf(req), '', true) as Record<string, unknown>;
    const q = step(s, { t: 'aiText', id: req.id, out }).state.prep!.board.find(x => x.id === req.ref)!;
    if (checkReply(req, out).ok.mods) expect(q.mods).toEqual(out.mods);
    expect(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : []))).toEqual(skills0);
    expect(questDrops(q).flatMap(d => (d.kind === 'ticket' ? [d.ticket.text] : []))[0]).toContain('a cold wind moves through the reeds') // E-0040: a drop line lands as a phrase;
    expect(q.title).toBe('Reeds and Bones');
  });

  it('a recruit hidden in its ticket takes the AI\'s skill picks from its deal, then asks for its abilities; a revealed one keeps its skills (D-0721)', () => {
    const s = hide(newGame({ seed: 3 }), { id: 'tx', kind: 'recruit', star: 3, level: 1, leans: [], text: 'Stranger ★★★ (recruit): a tall woman with a crossbow', from: 'inn', week: 1 });
    const req = aiRequests(s).find(r => r.kind === 'recruit' && !r.fixed)!;
    if (req.kind !== 'recruit') throw new Error('no recruit request');
    const m0 = s.roster.hidden!.tx!, out = fakeOut(promptFor(req).schema as Sc, '', true) as Record<string, unknown>;
    const s2 = step(s, { t: 'aiText', id: req.id, out }).state, m = s2.roster.hidden!.tx!;
    if (req.work.n) for (const k of out.work as string[]) expect(m.skills[k as keyof typeof m.skills]).toBeTruthy();
    for (const k of req.known) expect(m.skills[k as keyof typeof m.skills]).toBeTruthy(); // D-0466: the given facts (the wild, a lean's skill) stand
    expect(m.name).toBe(m0.name); // D-1186: the engine's name; a name in the reply is ignored
    expect(m.job).toBe(bestSkill(m)); // D-1211: the work pose's trade follows the picks that landed
    expect(m.backstory).toBe('A cold wind moves through the reeds.');
    expect(s2.rng).toEqual(s.rng); // ui-ai.md checklist 18
    expect(aiRequests(s2).filter(r => r.kind === 'abilities').length).toBe(1); // D-0561 item 8: one fight call a merc
    expect(step(s2, { t: 'reveal', ticket: 'tx' }).state.roster.met[0]!.skills).toEqual(m.skills); // the reveal shows it as written
    // a late reply (the Stranger already revealed, then hired) lands its text, never its picks
    for (const late0 of [step(s, { t: 'reveal', ticket: 'tx' }).state]) {
      const u = late0.roster.met[0]!, met = step(late0, { t: 'aiText', id: req.id, out }).state.roster.met[0]!;
      expect(met.skills).toEqual(u.skills);
      expect(met.backstory).toBe('A cold wind moves through the reeds.');
      const hired = clone(late0); hired.roster.mercs.push(hired.roster.met.shift()!);
      expect(step(hired, { t: 'aiText', id: req.id, out }).state.roster.mercs.find(x => x.id === u.id)!.skills).toEqual(u.skills);
    }
  });

  it('D-1145: a merc\'s Quarters goods ride its recruit call: the prompt offers each tier\'s pool, one pick a tier lands (D-1103 point 982, was two); a bad slot takes the seeded deal', () => {
    expect(LEDGER.quarters.picks).toBe(1); // D-1103 point 982: one own pick a tier (was 2, point 540)
    const s = newGame({ seed: 6 }), m = s.roster.mercs[1]!, dealt = clone(m.quarters!);
    const req = aiRequests(s).find(r => r.kind === 'recruit' && r.ref === m.id)!;
    if (req.kind !== 'recruit' || !req.quarters) throw new Error('no Quarters on the recruit call');
    const p = promptFor(req), sc = (p.schema as Sc).properties!.quarters!;
    for (const [t, key] of [[2, 'simple'], [3, 'fine'], [4, 'rich']] as const) {
      expect(p.user).toContain(`- ${key}: ${quartersPool(t).join(', ')}`);
      expect(sc.properties![key]).toMatchObject({ type: 'array', minItems: 1, maxItems: 1, items: { enum: quartersPool(t) } });
      expect(dealt[t]).toHaveLength(1);
    }
    const land = (quarters: unknown): Record<string, string[]> => { const r = step(s, { t: 'aiText', id: req.id, out: { quarters } }); expect(r.state.rng).toEqual(s.rng); return r.state.roster.mercs[1]!.quarters!; };
    // a good answer lands as given (case and spaces forgiven); a pick past the one asked is not taken
    expect(land({ simple: ['Pipeweed ', 'mead'], fine: ['cages'], rich: ['opium'] })).toEqual({ 2: ['pipeweed'], 3: ['cages'], 4: ['opium'] });
    // an off-pool good, a missing tier: that slot alone takes the seeded deal's good
    expect(land({ simple: ['dragons'], fine: ['cages'] })).toEqual({ 2: dealt[2], 3: ['cages'], 4: dealt[4] });
    expect(checkReply(req, { quarters: { simple: ['dragons'], fine: ['cages'] } }).bad).toEqual(expect.arrayContaining(['quarters.simple.1', 'quarters.rich.1']));
    expect(checkReply(req, { quarters: { simple: ['dragons'], fine: ['cages'] } }).bad).not.toContain('quarters.fine.1');
    // no answer: the seeded deal stands (the AI-off path)
    expect(land(undefined)).toEqual(dealt);
    // a captive's call asks none (its room is a cell): it keeps the seeded deal
    const c = hide(newGame({ seed: 6 }), { id: 'tc', kind: 'captive', star: 2, level: 1, leans: [], text: 'Stranger (captive)', from: 'inn', week: 1 });
    const cr = aiRequests(c).find(r => r.kind === 'recruit' && r.captive);
    expect(cr).toBeTruthy();
    if (cr?.kind === 'recruit') { expect(cr.quarters).toBeUndefined(); expect(promptFor(cr).user).not.toMatch(/^quarters:/m); }
  });
  it('D-1103 point 1041: each own Quarters good gets a few words of flavor from the same call, shown beside it in both UIs', () => {
    const s = newGame({ seed: 6 }), m = s.roster.mercs[1]!;
    const req = aiRequests(s).find(r => r.kind === 'recruit' && r.ref === m.id)!;
    if (req.kind !== 'recruit' || !req.quarters) throw new Error('no Quarters on the recruit call');
    const p = promptFor(req), sc = (p.schema as Sc).properties!.quartersUse!;
    expect(p.user).toMatch(/^quartersUse: under the same list names, for each good picked in quarters, why they want it/m);
    for (const key of ['simple', 'fine', 'rich']) expect(sc.properties![key]).toMatchObject({ type: 'array', minItems: 1, maxItems: 1 });
    const land = (out: Record<string, unknown>) => step(s, { t: 'aiText', id: req.id, out }).state;
    const a = land({ quarters: { simple: ['pipeweed'], fine: ['cages'], rich: ['opium'] }, quartersUse: { simple: ['a pipe by the fire.'], fine: ['for his pet finches'], rich: ['x'] } });
    const u = a.roster.mercs[1]!;
    expect(u.quartersWhy).toEqual({ pipeweed: 'a pipe by the fire', cages: 'for his pet finches' }); // one word is too few: no flavor
    const shown = { ...a, screen: { name: 'merc', id: u.id, from: 'base' } } as typeof a;
    expect(renderScreen(shown, choices(shown))).toContain('pipeweed (a pipe by the fire)');
    // a flavor for an off-pool good, or with a digit, is dropped; no answer: no flavor
    const b = land({ quarters: { simple: ['dragons'], fine: ['cages'], rich: ['opium'] }, quartersUse: { simple: ['to ride them'], fine: ['for 3 birds'], rich: ['dreams of the east'] } });
    expect(b.roster.mercs[1]!.quartersWhy).toEqual({ opium: 'dreams of the east' });
    expect(land({}).roster.mercs[1]!.quartersWhy).toBeUndefined();
  });

  it('D-0466, D-0472 item 3: the AI\'s other picks never move a lean\'s battle skill: it keeps its skill and its fighting state', () => {
    let hits = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = hide(newGame({ seed }), { id: 'tx', kind: 'recruit', star: 3, level: 1, leans: [{ group: 'Skill', name: 'Melee', star: 3, strength: 'guaranteed' }], text: 'Stranger (recruit): a spear on a shoulder', from: 'inn', week: 1 });
      const req = aiRequests(s).find(r => r.kind === 'recruit' && !r.fixed)!;
      if (req.kind !== 'recruit') throw new Error('no recruit request');
      const m0 = s.roster.hidden!.tx!, d = m0.deal!;
      const altWork = req.work.deal.filter(k => !d.picked.work.includes(k as never)).slice(0, req.work.n);
      if (!req.work.n || altWork.length < req.work.n) continue; // the work picks must differ, so the AI's pick re-hands the stars
      hits++;
      const out = { ...(fakeOut(promptFor(req).schema as Sc, '', true) as Record<string, unknown>), work: altWork, battle: [...d.picked.battle] };
      const m = step(s, { t: 'aiText', id: req.id, out }).state.roster.hidden!.tx!;
      expect(m.deal!.picked.work).toEqual(altWork);
      expect(m.skills.Melee!.star).toBe(m0.skills.Melee!.star);
      expect(m.battle.find(b => b.skill === 'Melee')).toEqual(m0.battle.find(b => b.skill === 'Melee')); // its move, mods, style and deal
      expect(m.battle.map(b => b.skill).sort()).toEqual(m0.battle.map(b => b.skill).sort());
    }
    expect(hits).toBeGreaterThan(0);
  });

  it('D-0561 item 8: a fighter\'s call picks a style, names the weapon, picks the move and its mods, and names the move', () => {
    const s = newGame({ seed: 5 });
    const m = s.roster.mercs.find(x => x.battle.length)!, b = m.battle[0]!;
    s.ai.requests = [];
    abilitiesRequest(s, m, b);
    const r = aiRequests(s)[0]!;
    if (r.kind !== 'abilities') throw new Error('no fight request');
    expect(r.styles).toEqual(b.deal!.styles);
    expect(r.deal.map(d => d.name)).toEqual(b.deal!.abilities.map(id => FOE_ABILITIES[id]!.name));
    for (const d of r.deal) expect(d.text).not.toMatch(/\d/); // the model never sees a number
    const p = promptFor(r);
    expect(Object.keys((p.schema as Sc).properties!)).toEqual(['style', 'weapon', 'move', ...(r.take ? ['mods'] : []), 'name']);
    const move = b.deal!.abilities.find(id => id !== b.ability) ?? b.ability, style = b.deal!.styles.at(-1)!;
    const mods = legal(r.offer, r.take);
    const out = { style, weapon: 'notched war axe', move: FOE_ABILITIES[move]!.name, ...(r.take ? { mods } : {}), name: 'Bone Splitter' };
    const s2 = step(s, { t: 'aiText', id: r.id, out }).state, m2 = s2.roster.mercs.find(x => x.id === m.id)!, b2 = m2.battle[0]!;
    expect(b2).toMatchObject({ ability: move, name: 'Bone Splitter' });
    expect(styleOf(m2)).toEqual({ kind: 'style', name: style, skin: 'notched war axe', skill: b.skill }); // D-0584: the style is a trait, the weapon its skin
    expect(s2.rng).toEqual(s.rng);
    // a move outside the deal is refused, the rest lands
    const s3 = step(s, { t: 'aiText', id: r.id, out: { ...out, move: 'Moonbeam' } }).state, m3 = s3.roster.mercs.find(x => x.id === m.id)!;
    expect(m3.battle[0]!.ability).toBe(b.ability);
    expect(styleOf(m3)!.skin).toBe('notched war axe');
  });

  it('D-0562: a Magic merc\'s call offers its two dealt elements; a style named for an element sets it, another style takes the AI\'s element, AI off the first', () => {
    const s = newGame({ seed: 8 });
    const m = newMerc(s, { battle: 1 });
    m.battle = [rollBattleSkill(seedRng(3), 'Magic', 2)];
    m.traits = [...m.traits.filter(t => t.kind !== 'style'), styleTrait(m.battle[0]!)];
    s.roster.met.push(m); s.ai.requests = [];
    const b = m.battle[0]!, [e0, e1] = b.deal!.elements!;
    expect(b.type).toBe(e0);
    abilitiesRequest(s, m, b);
    const r = aiRequests(s)[0]!;
    if (r.kind !== 'abilities') throw new Error('no fight request');
    expect(r.elements).toEqual([typeLabel(e0), typeLabel(e1)]);
    expect(Object.keys((promptFor(r).schema as Sc).properties!).slice(0, 2)).toEqual(['style', 'element']);
    const out = (style: string, element: string) => ({ style, element, weapon: 'rune-cut staff', move: r.deal[0]!.name, ...(r.take ? { mods: legal(r.offer, r.take) } : {}), name: 'Cold Hand' });
    const land = (o: Record<string, unknown>) => step(s, { t: 'aiText', id: r.id, out: o }).state.roster.met.find(x => x.id === m.id)!.battle[0]!;
    const own1 = ELEMENT_STYLE[e1 as keyof typeof ELEMENT_STYLE]!, other = b.deal!.styles[2]!;
    expect(land(out(own1, typeLabel(e0))).type).toBe(e1);    // the style named for an element wins
    expect(land(out(other, typeLabel(e1))).type).toBe(e1);   // another style: the AI's element
    expect(land(out(other, 'Lightning-ish')).type).toBe(e0); // a refused element: the engine's pick stands
  });
  it('D-0631: a merc with no combat skill gets the fighter\'s call for its improvised attack: the move, mods and name (no style or weapon), told the skill it uses', () => {
    const s = newGame({ seed: 5 });
    s.ai.requests = [];
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const m = newMerc(s, { battle: 0 }), b = m.improvised!;
      s.roster.met.push(m);
      abilitiesRequest(s, m, b);
      const r = aiRequests(s).at(-1)!;
      if (r.kind !== 'abilities') throw new Error('no fight request');
      expect(r).toMatchObject({ skill: b.skill, uses: bestSkill(m), styles: [] });
      const p = promptFor(r), keys = Object.keys((p.schema as Sc).properties!);
      expect(keys).toEqual([...(r.elements.length ? ['element'] : []), 'move', ...(r.take ? ['mods'] : []), 'name']);
      expect(p.user).toContain(`They fight as ${b.skill}`);
      expect(p.user).toContain(`Untrained in fighting, they use their ${aiSkill(bestSkill(m))}`); // D-1103 point 938: Athletics reads Physical labor
      const move = b.deal!.abilities.find(id => id !== b.ability)!, mods = legal(r.offer, r.take);
      if (!r.take || mods.length < r.take || n++ > 3) continue;
      const out = { ...(r.elements.length ? { element: r.elements.at(-1) } : {}), move: FOE_ABILITIES[move]!.name, mods, name: 'Pick Jab' };
      expect(checkReply(r, out).bad).toEqual([]);
      const s2 = step(s, { t: 'aiText', id: r.id, out }).state, m2 = s2.roster.met.find(x => x.id === m.id)!;
      expect(m2.improvised).toMatchObject({ skill: b.skill, ability: move, name: 'Pick Jab' });
      expect(m2.improvised!.mods.map(x => (x.mod === 'to' ? `to ${typeLabel(x.type)}` : x.mod)).sort()).toEqual([...mods].sort());
      expect(m2.battle).toEqual([]);
      expect(styleOf(m2)).toBeUndefined();
      expect(s2.rng).toEqual(s.rng);
    }
    expect(n).toBeGreaterThan(0);
  });
});
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

describe('the Base report\'s speech bubbles (ui-ai.md checklist 19, 21; D-0320)', () => {
  const toReport = (seed: number): GameState => {
    let s = newGame({ seed });
    for (let i = 0; i < 400 && s.phase !== 'report'; i++) s = step(s, autoPick(s, choices(s))!.cmd as Command).state;
    return s;
  };
  it('one request a week with the report\'s notes as its speakers (D-1180: up to P.ai.reportMax); with the AI off the report has no bubbles', () => {
    const s = toReport(4), reqs = aiRequests(s).filter(r => r.kind === 'report');
    expect(s.report!.bubbles).toEqual([]);
    expect(reqs.length).toBe(1);
    const req = reqs[0]!;
    if (req.kind !== 'report') throw new Error('no report request');
    expect(req.speakers.map(x => [x.unit, x.about])).toEqual(s.report!.notes!.map(n => [n.unit, n.why])); // D-0600: the one list
    expect(req.speakers.length).toBeGreaterThanOrEqual(2);
    expect(req.speakers.length).toBeLessThanOrEqual(P.ai.reportMax);
    expect(new Set(req.speakers.map(x => `${x.unit}:${x.about}`)).size).toBe(req.speakers.length); // D-1180: a merc may speak twice, never twice of one thing
  });
  it('a reply lands as bubbles; a line with a digit is skipped; the request expires with the week', () => {
    const s = toReport(4), req = aiRequests(s).find(r => r.kind === 'report')!;
    if (req.kind !== 'report') throw new Error('no report request');
    const out = Object.fromEntries(req.speakers.map((_, i) => [`n${i + 1}`, i === 0 ? 'Lost 3 teeth out there.' : 'Bread was burnt again.']));
    const after = step(s, { t: 'aiText', id: req.id, out }).state;
    expect(after.report!.bubbles).toEqual(req.speakers.slice(1).map(x => ({ unit: x.unit, line: 'Bread was burnt again.', about: x.about })));
    expect(after.rng).toEqual(s.rng);
    const next = step(s, choices(s).find(c => c.id === 'next')!.cmd).state;
    expect(aiRequests(next).some(r => r.kind === 'report')).toBe(false);
  });
});

describe('the rng contract (ui-ai.md checklist 18)', () => {
  it('applying any AI reply never draws from the game\'s rng', async () => {
    let s = newGame({ seed: 21 });
    const r = await settle(s, { transport: fake(true), provider: 'haiku' });
    expect(r.calls).toBeGreaterThanOrEqual(6);
    expect(r.state.rng).toEqual(s.rng);
    s = r.state;
    expect(aiRequests(s).filter(x => x.kind !== 'abilities')).toEqual([]);
  });

  it('a seed plays the same with the AI on (its own picks kept) as off', async () => {
    const play = async (on: boolean): Promise<GameState> => {
      let s = newGame({ seed: 8 });
      const opts = { transport: sameTransport(() => aiRequests(s)), provider: 'haiku' as const };
      for (let i = 0; i < 2000 && s.week <= 5; i++) {
        if (on) s = (await settle(s, opts)).state;
        const c = autoPick(s, choices(s));
        if (!c) break;
        s = step(s, c.cmd as Command).state;
      }
      return s;
    };
    const off = await play(false), on = await play(true);
    expect(on.rng).toEqual(off.rng);
    expect(on.history.map(h => [h.gold, h.mercs, h.levelSum, h.quest?.outcome])).toEqual(off.history.map(h => [h.gold, h.mercs, h.levelSum, h.quest?.outcome]));
    expect(on.roster.mercs.map(m => m.name)).toEqual(off.roster.mercs.map(m => m.name)); // D-1186: names are the engine's, the same with the AI on
    expect(on.roster.mercs.map(m => m.backstory)).not.toEqual(off.roster.mercs.map(m => m.backstory)); // the text did land
  });

  it('every call failing: the game runs on its own text and the queue stays small (checklist 16)', async () => {
    let s = newGame({ seed: 2 });
    const failing: Transport = async () => { throw new Error('offline'); };
    for (let i = 0; i < 3000 && s.week <= 6; i++) {
      s = (await settle(s, { transport: failing, provider: 'sonnet' })).state;
      const c = autoPick(s, choices(s));
      if (!c) break;
      s = step(s, c.cmd as Command).state;
      expect(aiRequests(s).length).toBeLessThan(40);
    }
    expect(s.week).toBeGreaterThan(6);
    expect(aiLog.at(-1)).toMatchObject({ status: 'fallback', error: 'offline' });
  });

  it('requests whose artifact is gone are pruned; a request expires with its week', () => {
    let s = newGame({ seed: 6 });
    const q = aiRequests(s).filter(r => r.kind === 'quest').map(r => r.id);
    for (let i = 0; i < 400 && s.week === 1; i++) s = step(s, autoPick(s, choices(s))!.cmd as Command).state;
    expect(aiRequests(s).some(r => q.includes(r.id))).toBe(false);
    expect(aiRequests(s).every(r => r.week === s.week)).toBe(true);
  });
});

describe('transports (no model is called)', () => {
  const quest = (): AiRequest => aiRequests(newGame({ seed: 5 })).find(r => r.kind === 'quest')!;

  it('Codex reads structured output and usage, and reports failed or incomplete turns', () => {
    const events = [
      { type: 'thread.started', thread_id: 'example' },
      { type: 'item.completed', item: { type: 'agent_message', text: '{"title":"Ash Road"}' } },
      { type: 'turn.completed', usage: { input_tokens: 140, cached_input_tokens: 100, output_tokens: 20 } },
    ].map(e => JSON.stringify(e)).join('\n');
    expect(parseCodexOutput(events)).toEqual({ text: '{"title":"Ash Road"}', tokensIn: 140, tokensOut: 20 });
    expect(() => parseCodexOutput('{"type":"turn.failed","error":{"message":"Usage limit reached"}}')).toThrow(/Usage limit/);
    expect(() => parseCodexOutput('{"type":"error","message":"Sign in with ChatGPT"}')).toThrow(/Sign in with ChatGPT/);
    expect(() => parseCodexOutput(events.split('\n').slice(0, 2).join('\n'))).toThrow(/no completed turn/);
    expect(() => parseCodexOutput(events.replace('{\\"title\\":\\"Ash Road\\"}', '[]'))).toThrow(/no structured output/);
  });

  it('Codex requires ChatGPT authentication, isolated config, schema output, and no shell or subagents', () => {
    const p = promptFor(quest());
    for (const provider of ['codex-luna', 'codex-sol'] as const) {
      const args = codexArgs(provider, '/tmp/schema.json', '/tmp/instructions.txt');
      expect(args).toContain('forced_login_method="chatgpt"');
      expect(args).toContain('model_provider="openai"');
      expect(args).toContain('model_instructions_file="/tmp/instructions.txt"');
      expect(args).toContain('shell_tool'); expect(args).toContain('multi_agent');
      for (const flag of ['--ignore-user-config', '--ignore-rules', '--ephemeral', '--output-schema']) expect(args).toContain(flag);
      expect(args[args.indexOf('--model') + 1]).toBe(PROVIDERS[provider].model);
      expect(args.join(' ')).not.toContain(p.user);
    }
  });

  it('Codex options keep the same field checks and count as subscription calls', async () => {
    for (const provider of ['codex-luna', 'codex-sol'] as const) {
      const cmd = await aiCommand(quest(), { transport: fake(), provider });
      expect(cmd.out).toBeTruthy();
      expect(aiLog.at(-1)).toMatchObject({ provider, status: 'ok', cost: 'subscription', model: PROVIDERS[provider].model });
      await aiCommand(quest(), { transport: async () => { throw new Error('codex: Usage limit reached'); }, provider });
      expect(aiLog.at(-1)).toMatchObject({ status: 'fallback', cost: 'subscription', error: 'codex: Usage limit reached' });
    }
  });

  it('Codex subprocess gets the game instructions and schema, strips paid keys, and cleans up', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'airaider-test-codex-')), bin = join(dir, 'codex');
    writeFileSync(bin, `#!/usr/bin/env node
const fs = require('node:fs');
const a = process.argv.slice(2), schema = a[a.indexOf('--output-schema') + 1];
const out = { instructions: fs.readFileSync(process.cwd() + '/instructions.txt', 'utf8'), schema: JSON.parse(fs.readFileSync(schema, 'utf8')), apiKey: !!process.env.OPENAI_API_KEY, codexKey: !!process.env.CODEX_API_KEY, directory: process.cwd() };
process.stdin.resume();
process.stdin.on('end', () => {
  console.log(JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(out) } }));
  console.log(JSON.stringify({ type: 'turn.completed', usage: { input_tokens: 4, output_tokens: 2 } }));
});
`, { mode: 0o700 });
    vi.stubEnv('CODEX_BIN', bin); vi.stubEnv('OPENAI_API_KEY', 'test-only'); vi.stubEnv('CODEX_API_KEY', 'test-only');
    try {
      const p = promptFor(quest()), reply = await callCodex(p, 'codex-luna'), out = JSON.parse(reply.text);
      expect(out).toMatchObject({ instructions: p.system, schema: p.schema, apiKey: false, codexKey: false });
      expect(existsSync(out.directory)).toBe(false);
      expect(reply.model).toBe('gpt-6-luna');
    } finally { vi.unstubAllEnvs(); rmSync(dir, { recursive: true, force: true }); }
  });

  it('builds the claude -p command: model, effort, schema, isolation, the prompt on stdin', () => {
    const p = promptFor(quest()), a = claudeArgs(p);
    expect(a.slice(0, 5)).toEqual(['-p', '--model', 'sonnet', '--effort', 'medium']);
    expect(claudeArgs(p, 'haiku').slice(0, 4)).toEqual(['-p', '--model', 'haiku', '--system-prompt']);
    expect(JSON.parse(a[a.indexOf('--json-schema') + 1]!)).toEqual(p.schema);
    for (const f of ['--no-session-persistence', '--strict-mcp-config', '--disable-slash-commands']) expect(a).toContain(f);
    expect(a[a.indexOf('--setting-sources') + 1]).toBe('');
    expect(a.join(' ')).not.toContain(p.user);
  });

  it('reads structured_output and fails on an error result', () => {
    expect(parseClaudeOutput(JSON.stringify({ is_error: false, structured_output: { title: 'x' }, usage: { input_tokens: 2, output_tokens: 5 } })).text).toBe('{"title":"x"}');
    expect(() => parseClaudeOutput(JSON.stringify({ is_error: true, result: 'Not logged in' }))).toThrow(/Not logged in/);
  });

  it('queues: Sonnet 2, Haiku 3 at once (ui-ai.md checklist 29)', async () => {
    expect([PROVIDERS.sonnet.parallel, PROVIDERS.haiku.parallel]).toEqual([2, 3]);
    expect(['luna', 'sonnet', 'haiku'].every(isProvider)).toBe(true);
    const q = limiter(2);
    let now = 0, peak = 0;
    await Promise.all(Array.from({ length: 6 }, () => q(async () => { now++; peak = Math.max(peak, now); await new Promise(r => setTimeout(r, 3)); now--; })));
    expect(peak).toBe(2);
  });

  it('logs each call: ok, partial with the refused fields, or fallback', async () => {
    const r = quest();
    await aiCommand(r, { transport: fake(), provider: 'haiku' });
    expect(aiLog.at(-1)).toMatchObject({ kind: 'quest', provider: 'haiku', status: 'ok', cost: 'subscription' });
    await aiCommand(r, { transport: async () => ({ text: JSON.stringify({ q1: { title: 'Nine Wolves 9' } }), tokensIn: 1, tokensOut: 1 }), provider: 'haiku' });
    expect(aiLog.at(-1)!.status).toBe('partial');
    expect(aiLog.at(-1)!.rejected).toContain('title');
    await aiCommand(r, { transport: async () => ({ text: 'not json', tokensIn: 1, tokensOut: 1 }), provider: 'luna' });
    expect(aiLog.at(-1)).toMatchObject({ status: 'fallback', provider: 'luna' });
  });
});
