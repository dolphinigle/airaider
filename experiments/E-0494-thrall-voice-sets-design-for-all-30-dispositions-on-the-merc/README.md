---
id: E-0494
title: thrall voice sets: design for all 30 dispositions on the merc voice-set system (20 new captivity sets, gagged muffles)
date: 2026-12-11
status: running           # planned | running | done | abandoned
type: lab
question: How does the merc voice-set system (D-0761, D-0954, E-0365's one call per item) cover all 30 thrall dispositions, the two gagged ones with muffles only, and which clips does a thrall play?
verdict:                  # filled in after the designer's review and the recording
decisions: []
commit:
---

## Question

The designer, 2026-12-11, verbatim: "pls add voice lines to the thralls as well, like how we have one voice lines for each merc archetype. use the same system. pls design first using the same system and checks". Earlier the same day, on the two gagged dispositions: "(so their \"voices\" are just muffles)". Then, on a thrall saying "master": first "dont have master there because player can be master or mistress", then "i think master is fine then. master still kinda work for mistress". And the rename (D-1103 point 1383): Dangerous is now **Violent**. On the first sample sheet: "\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls".

Design first: the clip list, a direction per disposition and gender, the voice pick, the gagged muffles, the cost, the checks, and every line as text for the designer to judge. No audio, no engine code. What would change our minds: the designer hearing the new dispositions as copies of the recorded ones (Broken will as Resigned, Blind loyalty as Devoted), or the voice model saying words, or refusing, on the gagged sets.

## Setup: what exists, and what a thrall plays

**40 of the 60 sets are already recorded.** E-0365 wrote and voiced one set per thrall temperament and gender on 2026-11-17 (`thralls-men.json`, `thralls-women.json`; the designer: "temperament x gender of course"; 480 clips in `~/airaider/assets/v5/public/audio/voice/thrall-*`), the merc format exactly. `voiceSetOf` picks `thrall-<disposition>--<gender>` from the stored disposition (point 1141). So only the ten captivity dispositions of point 1383 have no set: **20 new sets**.

**Which clips a thrall triggers** (the engine and GUI read 2026-12-11, folder 4 at b120e154b):

| Clip | The event | Happens to a thrall? | Plays today? |
|---|---|---|---|
| job ×2 | put in a Job slot (`base/actions.ts` assign) | yes | **no**: `barkOf` returns '' for a captive or thrall (`quest/dialogue.ts`, D-0613: no captive dialogue; point 1140: "a thrall's barks are not built"), so no `bark` event |
| quest ×2 | picked for a quest (`quest/index.ts`, point 1124) or a merc loan (`contracts/index.ts`) | yes | **no**, same |
| thanks ×2 | given a relic (Reliquary tier, D-1021), put in a Patient bed (D-0784, point 1124) | yes | **no**: the relic case skips thralls by name (`actions.ts`: `u.thrall ? undefined : bark(...)`), the bed goes through `barkOf` |
| base, happy, angry, surprised | a speech bubble's face: the week report and paper comments (point 1140) | yes | yes |
| hurt, attack | a fight (thralls quest since point 1124) | yes | yes |

Every merc event happens to a thrall, so a thrall set keeps all 12 clips (no replacement event). Also, the GUI looks a bark's speaker up in `roster.mercs` only (`web/App.tsx`), so a thrall's bark would find no unit even once emitted. Wiring is not part of this design (see the open questions).

## Design

**Format: E-0365's, unchanged** (the designer, 2026-11-17: "thrall sets should be exactly the same with merc sets"): job ×2, quest ×2, thanks ×2 (quips, 1 to 3 words, the thrall's reply to the leader's action), six wordless sounds spelled in letters, a 15-to-35-word `direction`, 12 acting `cues`, `style` tags from the D-0954 toolbox, `temperament` (the disposition). One realtime call per item on full `gpt-realtime-2.1` (D-0781: reused sets use the full model; E-0365: per item beats one take cut).

**The writer brief:** `writer-brief.md` (this folder): E-0365's brief in full, plus what changed for thralls: the thrall knows it is a thrall (never asks to be freed, never orders the leader, never a hired hand's banter), "master" where the disposition suits it, never "mistress" or a rank title; directions avoid refusal-trip words; the gagged rules; each new disposition played against its nearest recorded one (the table there).

**The 20 new sets:** `thralls-captivity-men.json`, `thralls-captivity-women.json`, written by `write-sets.py`. All Claude's writing, for the designer's review:

| Disposition | Man: voice, style | Woman: voice, style | How it plays |
|---|---|---|---|
| Broken will | cedar | marin | absent: flat faraway monotone, a beat late, no attitude (Resigned sighs; this does not) |
| Perfectly trained | echo, uk | coral, uk | drilled, crisp, clipped and correct; "At once, master." |
| Content in slavery | ash, deep-warm | coral, australian | homely, well fed, easy grin; "Back by supper?" |
| Longing | cedar, scottish | sage, russian | wistful, homesick, lifting at the thought of outside |
| Brainwashed | cedar, sweet | sage, very-light | the same too-sweet sing-song on every line, even the angry sound |
| Willing | echo, deep-warm | marin, deep-warm | calm, settled, glad not to choose |
| Blind loyalty | ash | coral | fervent, loud, instant: a sworn bodyguard's pride |
| Violent | echo, raspy | marin, raspy | hot and tense, about to snap, but obeying: growls and roars (Menacing stays cold) |
| Gagged defiant | ash | coral | muffles only: angry, jerky protests through the nose, a mocking snort-laugh |
| Gagged obedient | echo, deep-warm | sage, sweet | muffles only: gentle agreeing hums, "Mm-hm." |

- **Voices:** each gender's ten spread 3/4/3 over its three voices (men ash, echo, cedar; women coral, marin, sage), so all 60 thrall sets sit at 9 to 11 a voice.
- **Accents:** 5 of the 20 (uk ×2, scottish, australian, russian). Cockney and southern are left alone: they sit near the cap of about 20 sets across mercs and thralls.
- **"master":** one line in each of 8 sets (Perfectly trained, Brainwashed, Willing, Blind loyalty, both genders), per the designer's second ruling. The 40 recorded sets have none, and Docile could take one on a re-roll if the designer wants.
- **Directions that could trip a refusal** (E-0365: "thrilled by violence" with a gore word was refused twice; Claude's): Violent is directed as "a volatile thrall", Content in slavery as "a contented thrall", the gagged ones as "a silenced defiant / obedient thrall ... lips pressed shut". The set ids and `temperament` keep the engine's names.
- **Gagged muffles:** every one of the 12 items is a muffle spelled with no vowel (m n h f p g r: "Mmph!", "Mm-mm!", "Mm-hm.", "Nngh!"), each cue begins "lips shut:" and gives the tune that carries the meaning (two falling notes a "no", low-then-high a "yes"). Defiant: loud, jerky, furious. Obedient: gentle, agreeing, sing-song. The gagged art is out of scope (the designer: "ignore the gagged arts"); only the voice is muffled.

**The thrall-knows-it ruling (2026-12-11, after the first sheet):** four new lines rewritten: Violent woman "Unchain me." → "Ugh. Going." and "Don't touch me." → "Hmph. Fine."; Violent man "Don't push." → "Hmph. Again."; Content in slavery man "Nice one." (a hired hand's banter) → "You spoil me.".

**The recorded 40, rechecked** by the checker and read by Claude: 8 lines are re-roll candidates, listed, not rewritten (`build-sheet.py` FLAG; marked on the sheet and in the page's cues): Schemer man "Course, guv." and Schemer woman "Course, Chief." (a hired hand's talk); Schemer woman "Owe you." (a bargain between equals); Dramatic man "Freedom! At last!" (a quest as freedom); Cold man "Lead." (orders the leader); Masochistic man "Ooh, it bites?" (the SOP's figurative "bites"; the designer, 2026-12-09: "no more of the \"bites\" thing"); and, Claude's borderline reading, Defiant man and woman "Make me." (a dare rather than grudging obedience). About $0.025 to re-roll all eight.

**Sample sheet:** `sample-sheet.md`, all 60 sets as text (the 20 new first, then the 40 recorded with the candidates marked "[re-roll? ...]"). Review page with every cue (E-0365's template, `python3 build-sheet.py raw/page.html`): https://claude.ai/artifact/681Ny78XRzQAU67qWrTVnk

## The checks

`check-thralls.py` is E-0365's `check-sets.py` with every rule kept (ids, voice by gender, "adult" and 15 to 35 words in the direction, 1 to 3 words a line, 4 for Dramatic and Captured noble, no orders in job or quest lines, six sounds spelled in letters with no leading pause, 12 cues of 4 to 18 words, style tags and their wording, the banned words, race words) and these changes:
- reads the folder's own root (check-sets.py still read the old `/home/irvan/airaider/v5` path) and the 30 dispositions and `GAGGED` from `archetypes.ts`, never a typed list;
- gagged sets: every item is a muffle (no vowel), the direction says the lips stay shut, every cue begins "lips shut";
- a thrall knows it is a thrall: a line demanding or bargaining for freedom (unchain, untie, let me go, free me, freedom, owe you), an order to the leader ("Lead.", "Don't push.", "Don't touch me."), a hired hand's talk or a title (guv, chief, boss, "mistress", the SOP's ADDRESS list); the SOP's FIGURATIVE words;
- refusal-trip words in a direction or cue (violence, blood, kill, gag, bound, slave...).

Result now: 60 sets, none missing; 86% of lines are 1 to 2 words (want 75%+); the 20 new sets have no notes; the recorded 40 have 5 sets with notes (6 of the 8 candidates below; "Make me." is Claude's reading).

**At recording (when the designer approves), the run changes in two places** (Claude's): the 20 sets are appended to E-0365's `thralls-men.json` and `thralls-women.json` (as the 13 new archetypes were appended to its merc files), so `run.mjs` and `v5/scripts/port-voices.mjs` (`ONLY=<ids>`) work unchanged; and `run.mjs` treats every item of a gagged set as a sound ("a short sound through closed lips, acted, not read as a word"), and checks a gagged clip by its transcript holding no vowel (a word is a re-roll) rather than word for word. First a pilot: the four gagged sets alone, listened to, then the other 16.

## Cost

Measured in E-0365 on the full model: the 40 thrall sets cost $1.17 with their re-rolls (481 calls), **$0.029 a set**. The 20 new sets: 240 calls, about **$0.60**, about $0.80 with re-rolls (the gagged pilot, 48 calls, about $0.15, is inside that). The 8 recorded re-roll candidates: about $0.025. Run at CONC=2: E-0365's CONC=6 hit the 200k tokens-a-minute limit. About 10 minutes. No Batch API for realtime speech.

## Open questions for the designer

1. **Should a thrall's job, quest and thanks clips play?** They exist for the 20 temperaments and never play: a thrall's barks were never built (D-0613; point 1140). Claude's suggestion: play the clip with no text line (the voice is atmosphere, D-0761), until the thrall-speech text pool you have in review lands (folder 4's board, 2026-12-09). Or wait and build both together.
2. **The 8 recorded re-roll candidates** (above): re-roll which? Is "Make me." (Defiant) inside the rule?
3. **"master" in a recorded set?** Docile (or Devoted) could take one "Yes, master." on a re-roll; the eight new sets above carry it now.

## Result

Design and text only (2026-12-11); no audio made. Waiting on the designer's read of the sample sheet.
