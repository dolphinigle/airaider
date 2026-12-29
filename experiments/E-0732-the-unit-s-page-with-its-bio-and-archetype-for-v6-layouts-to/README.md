---
id: E-0732
title: The unit's page with its bio and archetype, for v6: layouts to pick from
date: 2026-12-29
status: done
type: lab                 # sim | playtest | lab | judge | research
question: Where do the bio and the archetype go on a unit's page, so that nothing now on it is lost?
verdict: "At the foot of the paper, as quiet flavor text: bio, archetype at the bottom right. The page is painted anew in woodcut with carved bars, for a merc, a thrall and a captive; accepted (point 3698)."
decisions: [D-1103]       # points 3666, 3679, 3683, 3689, 3691, 3692, 3697, 3698, 3699
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, in the notes on the clickable game (D-1103 point 3666, E-0730 `notes.md`): "also i just realized the main character page is missing their bio and archetype. the basic stuffs like this should be somewhere. pls concept art this again and propose to me. before doing the rest of the feedbacks, do this first."

## Setup

The accepted working screen of E-0663 (`mock/play/merc.html`, points 2486, 2487) with three layouts added by `mock/build.py` -> `mock/unit.html`; no new drawing, no cost. Page: https://claude.ai/artifact/8Gs9xYAsEzvZqsUeD9EevV (`page.py`; fifteen people).

- **A, on the paper:** the archetype as a heading and the bio under it open the paper, over the whole width; the facts begin below.
- **B, a Story page:** the archetype under the name; a second tab holds the bio, where they are from, who they are close to, what they remember.
- **C, on the picture:** archetype and bio under the name in place of the traits; the traits move to the top of the paper.

In all three: a pencil changes the bio (v5, point 1047; not a captive's), and the round buttons on the paper are light with a brown edge like the page's other buttons (the designer, same notes: "theres black buttons. they should be conssistnet"). A thrall and a captive show their disposition as archetype.

*Claude's own, for the designer to judge:* one archetype a unit (v5 may deal two), a captive's disposition shown, the sample bios (`mock/story.txt`, 56), the Story page's relations and memories (samples).

## Result

`mock/look.cjs` measured all 56 people in every layout: nothing leaves its column, the Morale list hides nothing, no words under the speech bubble. Only the fullest merc and one full thrall need a tighter page in A (one merc in C); there a bio over 300 letters is cut to three lines and a click opens it. Bios run 93 to 442 letters (v5's cap is 480). Haiku (`see.py`): every bio readable, none over a face; its other remarks are about things the accepted page already had.

**Claude's pick: A.** It is always in view and leaves the picture alone. B is the only one with a place for relations and memories.

## Verdict

**A is picked** (D-1103 point 3679); its bio looked weird, in the facts' own font and ink. Round 2, same page: only A, the bio as flavor text (Merriweather, regular, `#5c5c5c`, no glow, at most 900 px wide), upright (`a`) or italic (`ai`). All 56 people measured again: 0 remarks in both. Round 3 (point 3683): the archetype is flavor too, not a title, and both go to the bottom of the paper, under the facts; a full page cuts the bio to two lines, a click opens it. 0 remarks on all 56. The designer: "the artifact hangs": it fetched 32 MB before showing anything, with no word on it, and lost clicks made meanwhile. `page.py` now sends the shared pictures and one person first (about 6 MB), says Loading, and fetches the others when shown or quietly after; `shot.cjs` checks it over a 10 Mbit/s line (first person after 5.5 s). Round 4 (point 3689): the bio at the foot of the paper, the archetype at its bottom right without a label. **Bio and archetype: "looks fine now" (point 3691).** Round 5: the workplace is an icon alone; the XP and Morale block as a woodcut, four designs on one sheet (`prompts/block-1.txt`, `draw.sh`, Codex, no API cost; picture `raw/pics/block-1.png`). **The bars: A or C, for every progress bar in the game, depending on the screen (point 3692).** Round 6: the finished v6 icons on the working page (`mock/icons.py` reads E-0670's `where.json`), then the whole page redesigned by the painter with its layout kept (`prompts/page-1.txt`, attached: the working page and the sheet of bars; Codex, no API cost; `raw/pics/page-1.png`). Haiku: every word, number and icon right; the balloon in capitals, the Straight sign drawn differently. **"way cleaner and better" (point 3697);** the workplace icon bigger and without a box. Round 7: `page-1b` (the merc, mended), `thrall-1b` (Ichie; first draw had plain bars), `captive-1` (Ruzga), each drawn from its working page (`mock/shot1.cjs NAME`) with the merc's painting for the look; Codex, no API cost; Haiku: words, numbers and icons right. Waits for the word to save. B and C stay in `mock/build.py` (hash `b`, `c`).

**Accepted (point 3698):** "looks good! ... pls save this as the concept art instead." `page-1b`, `thrall-1b` and `captive-1` are `docs/img/concept-art/merc/unit-page-1/3/5`; the older six are gone.

**The same bars on four other screens (point 3699):** `prompts/bar-*.txt`, the accepted picture and the sheet of bars attached, 125 to 152 s each on Codex: both week reports, Morale, Terror (`raw/pics/bar-*.png`). Haiku, each half beside its original: no word or number differs, every bar as full as before. Still plain: the slim bars under the lessons of week 57 and the "80%" of Control on the Terror screen. Shown on E-0733's page.

**Point 3703:** the two week reports keep their old pictures; Terror's bar under the tug of war is carved too (`bar-mood-2b`, only that strip laid into `bar-mood-2`).

**Accepted (point 3711):** Morale (`bar-mood-1`) and Terror (`bar-mood-2c`) are `screens/mood-1-morale.jpg` and `mood-2-terror.jpg`.
