# Zero-context prompt audit

A separate reader inspected only the eight complete prompt JSON files, with no outputs or other repository context, before live-output evaluation.

## Field meanings

- Envelope name: quest_card identifier; system supplies gritty fantasy, plain concrete wording, no numerical prose.
- Foes, place, difficulty establish the quest. Optional atoms may appear as ordinary scenery.
- mods: exact allowed fight-modifier picks, with stated count and Swarm/Single target exclusivity.
- checks: exact skill picks/count from travel-skill deal.
- pair: Unknown-family only, exact weakness/resistance choice.
- foes: singular foe-kind names, specified count, one–three words, suited to context/modifiers.
- boss: last-fight boss name using its supplied word, one–three words.
- title: two–four plain words identifying foes/place/prize.
- hook: one short town-crier clause containing the quest objective and ending in an exclamation mark.
- drops: four short strings, recruit/captive/material/relic in order, describing discovery circumstances in this quest. Fewer than ten words each.
- Schema supplies required fields, types, enum labels and exact list lengths; no additional output fields.

## Reader’s cautions before outputs

All fields can be explained. Identity’s boundary (visible role/species/material) remains broad; the test must check whether the model supplies unrolled identity anyway. A’s reveal timing is implicit; B more clearly states the find is still unidentified. Recruit willingness and captive allegiance are not additional inputs. The town-crier voice’s scope across title/hook/drop lines is implicit.

Existing whole-quest limits include prose-only word counts/uniqueness, loose boss-word naming and fight-modifier scope. Those are not new mechanics to change in this ticket-wording lab; engine field validation remains in place.

Expected distinction: A should describe how finds turn up with identity deferred. B more strongly focuses on encounter circumstances and present lack of identity. Neither requires a fixed starting verb or sentence form.

## C audit, before its outputs

The reader inspected only the four new C prompts. The field now clearly means four unopened-ticket lines, in kind order; labels already identify their kinds. The line supplies where and under what circumstances the find was discovered, while the later reveal supplies its description. This display context makes the purpose clear without prescribing starting verbs or excluding nouns. Tense/grammatical form remain open and do not prevent understanding.

## D audit, before its outputs

The reader inspected only four D prompts. All fields/types remain clear; drops stays four strings in recruit/captive/material/relic order, each fewer than ten words. Its task is now to report circumstances on an unopened ticket, with identities/contents later. No tense, sentence form or opening verb is prescribed. Dropped rarity is irrelevant to discovery; material’s raw-crafting distinction need not appear in the note.

## E audit, before its outputs

The initial completion wording left label repetition and reveal timing ambiguous. Before any E calls, the prompt was rewritten to say the text follows each unopened ticket’s kind label and the find itself is revealed later. The reader reread the final rendered prompt and confirmed both issues resolved: four short strings in kind order, encounter circumstances only in the pre-reveal context, no remaining blocker. No output examples or prescribed starting verbs were added.
