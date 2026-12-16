// D-1103 point 1531 (the designer: "non combat mercs should comment when sent on quests. should comment specially when they are on a special
// quest where they get buff from their skill ... similarly normal mercs should comment when they go on those weird quests"; "i mean another
// comment possibility"): three more possible quest-start lines, in the stock intro and as the AI's remarks.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { specialIntros, stockIntro } from '../src/engine/quest/dialogue';
import { squadMatches } from '../src/engine/text/remarks';
import { attackSkill } from '../src/engine/roster';
import type { GameState, Quest, Run } from '../src/engine/types';
import { FACTIONS } from '../src/engine/data/factions';
import { factionTie } from '../src/engine/factions/relations';

function setup(): { s: GameState; run: Run } {
  const s = Array.from({ length: 60 }, (_, i) => newGame({ seed: i + 1 })).find(g => { const [x, y, z] = g.roster.mercs; return !y!.battle.length && !!z!.battle.length && new Set([x!, y!, z!].map(attackSkill)).size === 3; })!, nc = s.roster.mercs[1]!, fighters = s.roster.mercs.filter(m => m.battle.length);
  const ms = [fighters[0]!, fighters[1] ?? fighters[0]!, nc]; // its second merc has no combat skill: it improvises
  const fid = FACTIONS.find(f => ms.every(m => !factionTie(s, m, f.id)))!.id; // a client none of the squad is tied to (a tie opens first)
  const q = { ...s.quest.board[0]!, nodes: [], faction: { id: fid, envoy: 'x', favour: {}, weird: { kind: 'skill', skill: attackSkill(ms[0]!) } } } as unknown as Quest;
  return { s, run: { quest: q, squad: ms.map(m => m.id), items: {} } as unknown as Run };
}

describe('the quest-start specials', () => {
  it('the merc that answers says it suits it; the rest that they do not fit; the non-fighter that it is no fighter', () => {
    const { s, run } = setup(), [a, b, c] = run.squad;
    const sp = specialIntros(s, run, 'k');
    const skill = (run.quest.faction!.weird as { skill: string }).skill;
    expect(sp.filter(x => x.speaker === a).length).toBeGreaterThan(0);
    expect(sp.some(x => x.speaker === b)).toBe(true);
    expect(sp.filter(x => x.speaker === c).length).toBeGreaterThanOrEqual(1);
    expect(sp.every(x => !/\{|\}/.test(x.text))).toBe(true);
    const ms = squadMatches(s, run);
    expect(ms.some(m => m.id === a && m.sure && m.about.includes(skill))).toBe(true);
    expect(ms.some(m => m.id === b && !m.sure && m.about.includes('fights with'))).toBe(true);
    expect(ms.some(m => m.id === c && /is no fighter/.test(m.about))).toBe(true);
  });
  it('the stock intro opens on one of them on some runs, never with a slot left', () => {
    const { s, run } = setup();
    let hits = 0;
    for (let i = 0; i < 40; i++) { const r = { ...run, quest: { ...run.quest, id: `q${i}` } } as Run; const l = stockIntro(s, r)[0]!; expect(l.text).not.toMatch(/\{/); if (specialIntros(s, r, `${s.seed}:q${i}:intro`).some(x => x.text === l.text)) hits++; }
    expect(hits).toBeGreaterThan(5);
    expect(hits).toBeLessThan(40);
  });
});
