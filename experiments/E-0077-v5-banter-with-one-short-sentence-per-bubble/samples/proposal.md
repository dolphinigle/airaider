# Authored dialogue shape and cadence — awaiting review

No Luna calls. These are authored targets and a paper cadence comparison; no game changes.

## Proposed shape

One short sentence per bubble. Give a selected encounter both its setup and its result reaction, rather than independently rolling away either half.

| Encounter | Before | After |
|---|---|---|
| Party combat | One sentence from one merc | One or two sentences, split into bubbles |
| Party skill check | One setup sentence | One or two short lines reacting to the actual result |
| Solo, either kind | One sentence | One sentence |

The engine decides outcomes and the check performer. Post-check dialogue uses that performer and the correct success/failure branch. Combat reactions follow the actual result. Speaking does not add game actions or rewards. Brief replies can be ordinary; every beat need not perform an archetype gag.

## Cadence comparison

Exact count comparison is saved in cadence.json, from actual 3/5/6-node quest lengths. These are possible dialogue counts, not measured fun or a played UI.

| Policy | Easy | Medium | Hard | Read |
|---|---:|---:|---:|---|
| Every encounter | 3 | 5 | 6 | Too frequent for this request |
| Half-chance on earlier nodes + final | 2 average | 3 average | 3.5 average | Can still select every encounter |
| Final only | 1 | 1 | 1 | Little room for personality or checks |
| Half rounded up, final included | 2 | 3 | 3 | Recommended paper starting point |

Recommendation: `ceil(nodes / 2)` selected encounters, always including the final node when reached. Uniformly choose the remaining slots among earlier encounters. This is a presentation selection, not another quest-mechanics roll; later implementation should keep it independent of gameplay outcomes. No forced opening bubble. Unselected encounters still show normal gameplay and results.

For a five-node medium route, one possible selection is:

1. Gate fight: no bubbles.
2. Jammed winch check: setup/result dialogue.
3. Courtyard fight: no bubbles.
4. Ledger-reading check: setup/result dialogue.
5. Captain fight: setup/result dialogue, guaranteed final beat.

The engine may pick different earlier nodes; this route is an illustration, not a fixed check quota or another rule to encode.

## Two authored style examples

### Combat: the bandit captain — win branch

Situation: Lior, Isolde and Umber reach the toll hall. The captain and guards stand between them and the stolen grain wagons. The shown after-lines assume an engine-resolved win.

Before:

- Lior: I'll get his attention.

Fight resolves.

After:

- Isolde: You actually thought that through?
- Lior: You sound surprised.

### Skill check: repair a jammed winch

Situation: Isolde is the selected Crafting performer; the party needs the winch working to open an inner gate.

Before:

- Isolde: Give me a moment with this winch.

Engine rolls the check.

After success:

- Isolde: There, try it now.
- Umber: You make that look easy.

After failure (nonterminal branch; the quest continues):

- Isolde: The teeth are stripped.
- Lior: We'll find another way in.

Only the actual result branch is shown. A quest-ending failure would need an ending-aware reaction instead; it should not promise continued progress.

## Solo shape check

Umber alone, before a boar fight:

- Umber: That's close enough.

After an engine-resolved win:

- Umber: I need a drink.

One bubble each. This is a solo format illustration, not a third style example to add to the eventual prompt.

## Scope

Shape/cadence and exact authored lines need the designer's read before prompt/model work. Keep exactly two style examples in the eventual dialogue prompt, revised to the approved before/after shape. Optional speech patterns/examples, GUI/CLI speaker bubbles and quest/discovery continuity remain pending. D-0357 ticket text still has no approved replacement; the dialogue proposal does not solve its context gap.

## Designer review — accepted

> sound good. do allow things like Ouch! etc too.

Shape, cadence recommendation and authored targets accepted. Short interjections are valid bubbles. E-0078 trials this level; no need to treat the older E-0076 model outputs as accepted.
