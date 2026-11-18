---
id: D-1020
title: The quest-finished and end-week screens show every skill XP gain, its source, and why a gain came to nothing
status: accepted
date: 2026-11-18
decided-by: designer
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer read the screens as saying that mercs gained XP in skills a quest never tested. The engine already did the right thing (`weeklyXp`, `quest/run.ts`), but the screens did not show it. The engine's `gainSkillXp` only raised an event on a level-up (`skillUp`). A plain gain could not be seen. The Reward card showed the skills a merc used only as icons, with the gauge facts hidden behind a hover.

The designer, 2026-11-18, verbatim:

> i think this is also an unclear UI: the quest finished UI sand end week should VERY CLEARLY show which skills gain XP

The designer's wording correction, 2026-11-18, verbatim:

> our caps are soft cap right? so "at cap" should not happen?

## Decision

The rule stays as it is. Only the screens change.

- **Every skill XP gain is an event** (`skillXp`). The event carries:
  - the unit and the skill;
  - the XP the bar took, after the soft star-cap cut;
  - the level and the bar after;
  - the source: fight, check, work, lesson, loan, item or Pit lesson.

  A gain that comes to nothing is an event too, and says why in the player's words. It never says "at cap", because the star cap is soft:
  - past the star cap, the gain still comes, marked "slowed past its ★ cap";
  - at the D-0390 top, the bar holds one level and then waits: "bar full, waits for Brenna's Lv 7";
  - above what Morale supports, no XP comes: "no XP: Morale supports Lv 5";
  - a check taken in a skill the unit does not hold gives no XP: "not learned".
- **The week report sums them** (`report.skillXp`): one row per unit and skill, with the gain, the sources counted, the level before and after, and the bar as the week left it.
- **The quest-finished screen** (Reward, in the GUI and the text UI) has a block, "Skill XP", listing each living goer's skills that trained. Each skill shows:
  - its gain in large type;
  - its sources as chips, for example "⚔ 2 fights" or "🎲 check";
  - a level-up, marked "▲ Lv 4 → 5";
  - the bar after;
  - the stop, written out.

  One line gives the rule: "A quest trains only what it used: each fight, the skill each fighter attacks with; each check, its skill for the one who took it."
- **The end-week report** has the same block, "Skill XP this week", for every unit. Each unit shows what it did that week (quest, worked: Farm, lesson). Work and lesson gains are included. In the text UI the block replaces the old "Skill level-ups" list, because the level-ups are marked in it.

## Consequences

- Engine: `gainSkillXp` takes an optional source and always pushes a `skillXp` event. No number moves, and the golden is unchanged.
- The text UI does not print `skillXp` events one by one, and the GUI makes no toast of them. Both screens show them summed in the block.
- View helpers (`week/views.ts`): `skillXpGroups`, `skillXpView`, `skillXpText`, `XP_WHY`, `QUEST_XP_RULE`.
