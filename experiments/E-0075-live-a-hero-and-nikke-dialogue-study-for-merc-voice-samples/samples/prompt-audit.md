# Zero-context field audit

Before generation/evaluation, an independent reader read only prompts/dialogue.json. It could explain every field: shared quest objective, merc IDs/names/Bio/Persona/optional speech guide, ordered moment IDs and immediate unresolved situations; output events each contain attributed bubbles. No blocker found. An empty speech guide explicitly means ordinary speech. One to three bubbles, at most 24 words, and all three speakers across this lab sample are clear requirements.

Schema enforces shapes, allowed IDs and array sizes. Event uniqueness/order, word limit and cast coverage remain prose constraints, checked offline by lab.mts. Addressees are implicit in the dialogue; no recipient field is required for this proposal. Profile generation is not tested: those are authored fixtures, clearly identified in samples/input.json.

## B, audited separately before generation/evaluation

The same reader read only dialogue-B.json. No blocker. Bio is removed; Persona and optional speech remain. System now asks for plain, direct conversation; each scene requires an ask/warning/suggestion/complaint and a companion's reply about what to do now. Two or three bubbles replaces one to three. Very short replies are welcome. The third bubble may naturally continue the exchange; recipient stays implicit. Distinct speakers per exchange, word limits, all-speaker coverage and event uniqueness/order remain prose constraints; the final offline check verifies them. No game-rule or writing-quality judgment was delegated.
