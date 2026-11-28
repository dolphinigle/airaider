---
id: D-1155
title: The moment of the week says what it changed; the Paper's merc comments as sprites with speech bubbles
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # a display: no rule or number moves
supersedes: []
amends: [D-1127, D-1147]
superseded-by:
evidence: []
sources: []
---

## Context

The designer, playing (D-1103 point 639): "the moment of the week should xplain what opinion changes, if any." The Paper's moment of the week (D-1127 point 4: one of the week's recorded interactions, `s.relations.week`, a tied pair preferred) showed the sprite scene (D-1147) and the narration line. It did not show what the interaction did to the pair (D-1123: each interaction leaves an opinion moodlet of ±6, and the statuses follow opinion at their thresholds).

## Decision

The moment shows one more line under the scene and its narration, and the text UI's paper prints the same line after the moment's line:

    Opinion of each other: ▲ +6 (now +32); they became friends.

- **One number for both sides.** Opinion is shared both ways (D-1123 point 437: one value per pair, the unit card's "opinion" chip), so one change covers each side's.
- **Read from the record.** The change is the moment's own recorded opinion moodlet (the pair's `ops` entry for that week and sign), worth what it adds now: the opinion with it less the opinion without it, by the one opinion formula. "now" is the opinion as the unit card rounds it. A pair already held at ±100 shows "no change". The engine stores nothing new: `relations interactionChange` and `events/paper momentChange` are reads, and `PaperView.moment.change` carries the points, the now, the tie and the line.
- **A tie it tipped.** If this paper also carries the pair's tie notice for an interaction's tip (friends, good friends, best friends, rivals, nemeses, drifted apart, buried the hatchet, fell in love, made up), the line names it in the tie memory's words. Statuses follow the week's interactions together, so the tie is the pair's this week.
- **Colours.** On the web, ▲ and a good tie use the ok colour, ▼ and rivals, nemeses or drifted apart the bad one.
- If the interaction's record or a merc is gone, there is no line.

There is one moment of the week a week (D-1127 point 4), beside the solo moments and the status notices.

**The Paper's merc comments as sprites with bubbles** (D-1103 point 642). The designer, verbatim: "things in front page, "yargul: "good new for once"" should show sprite with dialogue bubble instead of those. for most". On the web Paper, a headline's merc comment is drawn as that merc's small sprite (its own sheet, the idle pose, 64 px tall) with the line in a speech bubble beside it, its tail toward the speaker and the first name in bold. The line stays text, so it can be read and selected. The bubble pops in once, and under reduced motion it is there at once. It stays about two text lines tall, so the Paper barely grows (point 629). A merc who has since left keeps the plain quote. The front page's headline comments are the only merc quotes the Paper prints. The text UI is unchanged.

## Consequences

`test/events-part2.test.ts` checks that the shown change equals the interaction's recorded moodlet, the now equals the card's opinion, a tipped tie is named, a pair at +100 shows "no change", and the text paper prints the line. `test/gui/moment.mjs` checks the line on the Paper, with its arrow the moment's way in the ok or bad colour. It also checks that each headline comment is a bubble holding the comment's line, beside a sprite whose image loaded, compact and inside the viewport.

Run on 2026-11-28: tsc 0; full suite 110 files passed (1185 tests). The GUI check passed on a seed-7 week-14 save (port 5199, AI off): "Opinion of each other: ▲ +6 (now +17)." under Ines and Ivar's scene, ▲ in the ok colour; three headline comments as sprite bubbles, each 61 px tall. `test/gui/moment-save.ts` now prefers a week that also has a headline comment.
