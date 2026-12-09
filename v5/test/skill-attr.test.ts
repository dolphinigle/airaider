// The designer 2026-11-20: "hovering over a skill (eg animal handling) should show what stat it is based on. better yet, highlight
// the stat when you hover over it" and "or color code it, eg str red". Both UIs name each skill's attribute: the GUI skill row's tip
// and coloured short name (the tile it lights shares the data-attr), the text UI's "Skill (ATTR)".
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { choices, newGame, skillAttrText, skillSplit } from '../src/engine';
import { SKILL_ATTR, isBattleSkill, type SkillName } from '../src/engine/data';
import { renderScreen } from '../src/cli/screen';
import { MercInspect } from '../src/web/screens/Merc';
import { clone } from '../src/engine/util';

describe('a skill names the attribute it is based on', () => {
  it('the tip words', () => {
    expect(skillAttrText('Animal Handling')).toBe('based on CHA (Charisma)');
    expect(skillAttrText('Melee')).toBe('based on STR (Strength)');
  });

  it('GUI: each skill row carries its attribute (tip, short name, data-attr) and the tiles carry theirs', () => {
    const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
    const html = renderToStaticMarkup(createElement(MercInspect, { s, m }));
    for (const a of ['STR', 'DEX', 'INT', 'CHA', 'CON']) expect(html).toContain(`class="mc-attr" data-attr="${a}"`);
    const shown = [...html.matchAll(/data-attr="(\w+)" data-skill="([^"]+)"/g)];
    expect(shown.length).toBeGreaterThan(0);
    for (const [, a, k] of shown) {
      expect(a).toBe(SKILL_ATTR[k as SkillName]);
      expect(html).toContain(skillAttrText(k as SkillName));
    }
  });

  it('D-1103 point 1034: the level reads base + bonus, the bonus explicit (attributes, relic), both UIs', () => {
    const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
    // a work skill the inspect card shows (its top four; D-1103 point 1304 moved Nature to CON, so the first skill held may not be on it)
    const shown = renderToStaticMarkup(createElement(MercInspect, { s, m })), k = (Object.keys(m.skills) as SkillName[]).find(x => !isBattleSkill(x) && shown.includes(`data-skill="${x}"`))!, a = SKILL_ATTR[k];
    m.traits = []; // the race and traits move attributes too
    for (const x of ['STR', 'DEX', 'CON', 'INT', 'CHA'] as const) m.attrs[x] = 100; // tenths
    expect(skillSplit(m, k).bonus).toBe(0);
    expect(skillSplit(m, k).text).toBe(String(skillSplit(m, k).base));
    m.attrs[a] = 160; // 16: 6 over 10, +5% a point
    const sp = skillSplit(m, k);
    expect(sp.bonus).toBeGreaterThan(0);
    expect(sp.text).toBe(`${sp.base} + ${sp.bonus}`);
    m.attrs[a] = 40;
    expect(skillSplit(m, k).text).toMatch(new RegExp(`^${skillSplit(m, k).base} − [\\d.]+$`));
    m.attrs[a] = 160;
    const html = renderToStaticMarkup(createElement(MercInspect, { s, m }));
    expect(html).toContain(`<b>${sp.base}</b><span class="mc-sbonus">+ ${sp.bonus}</span>`);
    const s2 = clone(s); s2.screen = { name: 'merc', id: m.id, from: 'base' } as typeof s2.screen;
    expect(renderScreen(s2, choices(s2))).toContain(`Lv ${m.skills[k]!.level} = ${sp.text}`);
  });

  it('text UI: the merc card lists each skill as "Skill (ATTR)"', () => {
    const s0 = newGame({ seed: 3 }), m = s0.roster.mercs[0]!, s = clone(s0);
    s.screen = { name: 'merc', id: m.id, from: 'base' } as typeof s.screen;
    const text = renderScreen(s, choices(s));
    for (const k of Object.keys(m.skills) as SkillName[]) expect(text).toContain(`${k} (${SKILL_ATTR[k]})`);
  });
});
