// The designer 2026-11-20: "hovering over a skill (eg animal handling) should show what stat it is based on. better yet, highlight
// the stat when you hover over it" and "or color code it, eg str red". Both UIs name each skill's attribute: the GUI skill row's tip
// and coloured short name (the tile it lights shares the data-attr), the text UI's "Skill (ATTR)".
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { choices, newGame, skillAttrText } from '../src/engine';
import { SKILL_ATTR, type SkillName } from '../src/engine/data';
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

  it('text UI: the merc card lists each skill as "Skill (ATTR)"', () => {
    const s0 = newGame({ seed: 3 }), m = s0.roster.mercs[0]!, s = clone(s0);
    s.screen = { name: 'merc', id: m.id, from: 'base' } as typeof s.screen;
    const text = renderScreen(s, choices(s));
    for (const k of Object.keys(m.skills) as SkillName[]) expect(text).toContain(`${k} (${SKILL_ATTR[k]})`);
  });
});
