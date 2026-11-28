---
id: D-1145
title: The recruit call picks each merc's Quarters goods, two a tier from each pool; the seeded deal fills a bad slot
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the design is the designer's (D-1103 points 538-540, 543, 594-595, 613); these are the build's choices
supersedes: []
amends: [D-1136]
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 613, the designer, verbatim: "AI picking merc quarter goods should be implemented too? they should be piggybacked in one of the queries btw, not adding a new one." The design (points 538-540, 594-595): each merc has 2 personal Quarters goods a tier at T2-T4, picked for that merc from a fixed pool per tier, the same pools for every merc (`DEFAULT.luxPool`, ported as `ledger.json quarters`); the picks fit the merc's personality (point 543: "it should support a wide range of \"personalities\""); every pool good reads plainly by name (point 595). D-1136 built the picks as a seeded deal (`roster dealQuarters`, `Merc.quarters`) and listed the AI pick as not built.

## Decision

**The call.** The recruit call (`src/ai/prompts/recruit.ts`, request `engine/text/ai.ts recruitRequest`), the one call that writes a merc's card (a met Stranger, a hidden recruit, each starter). No new call. A captive's recruit call asks none (its room is a cell; the merc card shows no picks for a captive or thrall): it keeps the seeded deal, also if it converts.

**The fields.** The request carries `quarters: { n, pools }` (n = `LEDGER.quarters.picks`, 2; the three pools keyed "2"-"4"). The answer has one object field `quarters` with three keys, each a strict enum array of exactly n goods from its tier's pool: `simple` (T2), `fine` (T3), `rich` (T4). The keys are words because the prompt carries no digit (D-0278). It sits after `bio` in the schema and the prompt (the picks follow from who the card is), before the greeting.

**The prompt words.** Four lines added to the rendered user text, after the bio line: one instruction line (26 words) and the three pools as compact lists (57 goods, 69 words with the labels), 95 words and 666 characters in all; the recruit prompt for seed 1's sample merc goes from about 2,770 to 3,440 characters (system + user; the test's cap is 4,600):

```
quarters: what they would like to keep in their room, to suit who they are, even before they own it: two different goods from each list.
- simple: rugs, candles, wool, ... pipeweed, mead
- fine: velvet, figurines, glassware, ... iron tools, honey
- rich: fine art, jewelry, gems, ... books, magic scrolls
```

**The fallback.** The seeded deal (`dealQuarters`) stays the AI-off path and is the request's `fallback.quarters`. `checkReply` (`quartersPicked`) checks slot by slot: a pick on its tier's pool and not taken already stands (case and spaces forgiven); a missing, repeated or off-pool pick takes the seeded deal's next good not taken (nor picked by a later valid slot), and that slot is logged bad (`quarters.simple.2`). So a partly bad answer keeps its good picks. The picks land through `applyRecruit` only while the unit's picks are open (`picksOpen`: hidden in its ticket, or a starter before the first End week), like the room's Style, so a merc card the player has seen never changes. No s.rng draw.

**The reader check** (AGENTS.md): a zero-context Opus agent read the full rendered prompt (system, user, schema) for seed 1's sample merc and explained every field correctly, quarters included (two different goods from each of the three lists, exact words). Its one real gap on the new field: nothing said what the lists are for, and with "simple / fine / rich" and "the things they keep in their room" a plain drifter seemed made to own gems. Fixed: "what they would like to keep in their room, ... even before they own it" (the picks are wants the Dormitory serves). Its other notes are on older fields (bio and speech's shared length, persona's "words from the archetypes", the greeting's word count, "How they were met" carrying a description), left for the prompt's owner; the overlap boots / fine boots and art / fine art across lists is harmless (each pick is checked in its own tier).

## Consequences

Each merc's Quarters goods now come from the AI with the AI on; both UIs show them as before (`week/views quartersPicks`, `quartersText`); nothing else in play changes. Tests (`test/ai.test.ts`): the prompt renders each pool as its list and enum; a good answer lands; a repeat, an off-pool good and a missing tier fall back slot by slot; no answer keeps the deal; a captive's call asks none; the rng is untouched. The test harness's "same answer" fake now copies `quarters` from the fallback with the other picks.
