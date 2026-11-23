// The browser check of D-0795 to D-0801 (UI and wording only): no record id reaches the player in either UI; a Material's next step
// (forge, Unknowns or the upgrade); the slot guide says what is true now; the notice names its Material plainly; the second bed
// counts after the first; a Patient's assign says it rests in a bed.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../src/engine';
import { BEDS_NODE, makeBuilding } from '../src/engine/base';
import { buildingTree, treeNodes, workDoes } from '../src/engine';
import { forgeLines, forgeNotice, forgeStep, relicSlotGuide, relicSlotState, ticketFrom, newTicket } from '../src/engine/roster';
import { BUILDINGS } from '../src/engine/data';
import { renderScreen } from '../src/cli/screen';
import { autoPick } from '../src/cli/policy';
import type { Command, GameState } from '../src/engine/types';
import { bedsInfirmary, forgeBuilding } from './unlock-helpers';

const ID = /\b[DE]-\d{4}\b/;
const play = (seed: number, weeks: number): GameState => {
  let s = newGame({ seed });
  for (let i = 0; i < 6000 && s.week <= weeks; i++) s = step(s, autoPick(s, choices(s))!.cmd as Command).state;
  return s;
};
/** A state rich in screens: the Library, the Forge, an Infirmary with beds, a Market, a Material held and one waiting. */
function rich(seed = 3): GameState {
  const s = newGame({ seed });
  s.base.buildings.Library = makeBuilding('Library', 4);
  s.base.buildings.Forge = forgeBuilding(5);
  s.base.buildings.Infirmary = bedsInfirmary(6);
  s.base.buildings.Market = makeBuilding('Market', 7);
  s.gold = 5000; s.base.prestige.held = 500;
  s.roster.tickets.push(newTicket(s, 'material', 2, 3, 'forge'));
  return s;
}
/** Every screen the base opens, and every building's card, rendered by the text UI. */
function allScreens(s0: GameState): string[] {
  const s = s0.phase === 'plan' ? { ...s0, screen: { name: 'base' as const } } : s0, out = [renderScreen(s, choices(s))];
  for (const c of choices(s).filter(x => x.cmd.t === 'open')) {
    const g = step(s, c.cmd).state;
    out.push(renderScreen(g, choices(g)));
  }
  return out;
}
const walk = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });
/** A source file's code without its comments (block, JSX and line comments). */
const code = (p: string): string => readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');

describe('no record id reaches the player (ui-language.md: plain words)', () => {
  it('the building cards\' data text (the ledger and research ports) holds no record id', () => {
    for (const f of ['ledger.json', 'research.json']) {
      const strings: string[] = [];
      JSON.parse(readFileSync(`src/engine/data/${f}`, 'utf8'), (_k, v) => { if (typeof v === 'string') strings.push(v); return v; });
      for (const x of strings) expect(x, f).not.toMatch(ID);
    }
    for (const b of Object.keys(BUILDINGS)) expect(BUILDINGS[b]!.base.text ?? '', b).not.toMatch(ID);
  });
  it('every text-UI screen of a rich state and of played games, every building card and the forge\'s words', () => {
    const states = [rich(), play(3, 12), play(5, 30)];
    for (const s of states) {
      for (const t of allScreens(s)) expect(t.match(ID)?.[0] ?? null, t.split('\n')[1]).toBeNull();
      for (const b of Object.keys(s.base.buildings)) {
        const g = { ...s, screen: { name: 'building' as const, id: b, from: 'base' as const } };
        expect(renderScreen(g, choices(g)).match(ID)?.[0] ?? null, b).toBeNull();
        expect((workDoes(s, b) ?? []).join(' ')).not.toMatch(ID);
        for (const n of treeNodes(buildingTree(s, b))) expect(`${n.name} ${n.line} ${n.gate ?? ''} ${n.why.join(' ')}`, b).not.toMatch(ID);
      }
      expect([...forgeLines({ ...s, screen: { name: 'forge' } }), ...relicSlotGuide(s), forgeNotice(s, s.roster.tickets).text].join(' ')).not.toMatch(ID);
    }
  }, 120_000);
  it('the web and text UIs\' code writes no record id outside its comments', () => {
    for (const p of [...walk('src/web'), ...walk('src/cli').filter(f => !/bench|calib/.test(f)), ...walk('src/engine')]) {
      const hit = code(p).split('\n').find(l => ID.test(l));
      expect(hit ?? null, p).toBeNull();
    }
  });
});

describe('a Material\'s next step (D-0798 item 4)', () => {
  it('the research, then the build while the Forge does not stand, the Unknowns while only a Material Unknown waits, the Forge once a Material is held', () => {
    const s = newGame({ seed: 3 });
    expect(forgeStep(s)).toBeNull();
    s.roster.tickets.push(newTicket(s, 'material', 2, 3, 'forge'));
    expect(forgeStep(s)?.go).toBe('research');
    s.base.research.push('Forge');
    expect(forgeStep(s)?.go).toBe('base');
    s.base.buildings.Forge = forgeBuilding(5);
    expect(forgeStep(s)?.go).toBe('unknowns');
    const id = s.roster.tickets.find(t => t.kind === 'material')!.id;
    const r = step({ ...s, screen: { name: 'unknowns' } }, { t: 'reveal', ticket: id }).state;
    expect(r.roster.materials.length).toBe(1);
    expect(forgeStep(r)?.go).toBe('forge');
  });
  it('the Forge notice names its Material plainly and sends the player to identify it', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings.Forge = forgeBuilding(5);
    const t = newTicket(s, 'material', 1.5, 6, 'forge');
    s.roster.tickets.push(t);
    const n = forgeNotice(s, [t]);
    const line = n.lines.find(l => l.startsWith('A Material arrived'))!;
    expect(line).toContain('(1½★)');
    expect(line).not.toContain('[');
    expect(n.go).toBe('unknowns');
    expect(ticketFrom(t)).toBe('the Forge');
  });
});

describe('the slot guide says what is true now (D-0798 item 3)', () => {
  it('the building slots: offered once any building reaches tier 2, on offer now once one has; the rooms: on offer on the Dormitory once it can buy it', () => {
    const s = newGame({ seed: 3 });
    for (const b of Object.values(s.base.buildings)) b.tier = 1;
    expect(relicSlotState(s, 'building').state).toContain('offered once any building reaches tier 2');
    const dorm = s.base.buildings.Dormitory!;
    dorm.tier = 2;
    expect(relicSlotState(s, 'building').state).toMatch(/^on offer now/);
    expect(relicSlotState(s, 'room').state).toMatch(/^on offer now: the Dormitory's .* upgrade/);
    expect(relicSlotGuide(s).every(l => !l.includes('offered once'))).toBe(true);
  });
});

describe('the Infirmary\'s beds (D-0799 item 3)', () => {
  it('before Patient beds the second-bed upgrade reads 1 → 2 (the beds upgrade opens the first); a Patient rests in a bed', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings.Library = makeBuilding('Library', 4);
    s.base.buildings.Infirmary = makeBuilding('Infirmary', 6);
    const line = (g: GameState) => treeNodes(buildingTree(g, 'Infirmary')).find(n => n.key === 'slot1')!.line;
    expect(line(s)).toBe('+1 Patient place (1 → 2)');
    s.base.buildings.Infirmary.nodes[BEDS_NODE] = 1; s.base.buildings.Infirmary.jobs[1]!.slots = 1;
    expect(line({ ...s })).toBe('+1 Patient place (1 → 2)');
    const m = s.roster.mercs[0]!;
    m.injuries = [{ kind: 'arm' as const, star: 1, name: 'Broken Arm', attr: 'STR' as const, week: s.week } as never];
    const r = step({ ...s, screen: { name: 'building', id: 'Infirmary', from: 'base' } }, { t: 'assign', building: 'Infirmary', job: 1, unit: m.id });
    const info = r.events.find(e => e.t === 'info');
    expect(info && 'text' in info ? info.text : '').toMatch(new RegExp(`^${m.name} rests in a bed at the Infirmary: Broken Arm 1★, treatment \\d+ gold`));
  });
});
