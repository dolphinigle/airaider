---
id: E-0494
title: thrall voice sets: design for all 30 dispositions on the merc voice-set system (20 new captivity sets, gagged muffles)
date: 2026-12-11
status: done              # planned | running | done | abandoned
type: lab
question: How does the merc voice-set system (D-0761, D-0954, E-0365's one call per item) cover all 30 thrall dispositions, the two gagged ones with muffles only, and which clips does a thrall play?
verdict: "All 60 thrall sets (30 dispositions x gender) and two new merc archetypes' sets on the merc system, recorded per item on full gpt-realtime-2.1: 351 calls, $0.91; gagged muffles voice cleanly with no word in 48 of 48; every line word for word"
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

Every merc event happens to a thrall, so a thrall set keeps all 12 clips (no replacement event). Also, the GUI looks a bark's speaker up in `roster.mercs` only (`web/App.tsx`), so a thrall's bark would find no unit even once emitted. Since D-1103 point 1385 (2026-12-11, built in another folder while this ran) a thrall plays its job, quest and thanks clips like a merc; the 40 recorded sets' clips play from then on.

## Design

**Format: E-0365's, unchanged** (the designer, 2026-11-17: "thrall sets should be exactly the same with merc sets"): job ×2, quest ×2, thanks ×2, six wordless sounds spelled in letters, a 15-to-35-word `direction`, 12 acting `cues`, `style` tags from the D-0954 toolbox, `temperament` (the disposition). One realtime call per item on full `gpt-realtime-2.1` (D-0781: reused sets use the full model; E-0365: per item beats one take cut).

**One source for all 60:** E-0365's `thralls-men.json` and `thralls-women.json` (the pipeline's input: `run.mjs`, `v5/scripts/port-voices.mjs`), 30 sets each since this pass. `rewrite.py` built them: the 40 as recorded on 2026-11-17 (kept here as `recorded-2026-11-17-*.json`) and the 20 new captivity sets (first written here by `write-sets.py`, now in git history), with every change below, each with its reason. `merc-sets.py` adds the four merc sets.

**The writer brief:** `writer-brief.md`: E-0365's brief in full, plus the thrall rules: the thrall knows it is a thrall; generic, mostly grunts; "master" where it suits, never "mistress" or a rank title; directions avoid refusal-trip words; the gagged rules; each new disposition against its nearest recorded one.

**The designer's rulings on lines (2026-12-11, verbatim):**
- "\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls": a thrall line never asks or bargains for freedom, never orders the leader, never sounds like a hired hand. Pushing back is in: "make me is fine".
- "making sure the dialogues are fine and not too specific. rmb these should serve mostly as grunts and stuffs": a clip plays over every occasion of its event, so a line names no job, place, object or situation; a thanks line fits a relic AND a Patient bed (D-0784); a quest line fits a loan, where the leader stays home.
- "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing.": Brainwashed is halting, flat and broken ("Yes. ...Yes.", "Ser...ving.", "Go...ing."), no longer sweet sing-song; the merc archetype brainwashed (point 1386) takes the same style.
- "broken will is incorrect. they should be like few words, words are hard. E.g., Y-yes... \"W-work...\"": Broken will is one or two words, the first sound stuttered, trailing off, frightened ("Y-yes...", "W-work...", "Th-thanks..."); distinct from Brainwashed's flat, calm, mid-word breaks.
- "master" (first "dont have master there because player can be master or mistress", then "i think master is fine then. master still kinda work for mistress"): one line in sets that suit it (Perfectly trained, Brainwashed, Willing, Blind loyalty, Docile).

**The 20 new sets** (Claude's writing):

| Disposition | Man: voice, style | Woman: voice, style | How it plays |
|---|---|---|---|
| Broken will | cedar, nervous | marin, nervous | frightened, words hard: one or two words, the first sound stuttered, trailing off ("Y-yes...", "W-work...") |
| Perfectly trained | echo, uk | coral, uk | drilled, crisp, clipped and correct; "At once, master." |
| Content in slavery | ash, deep-warm | coral, australian | homely, well fed, easy grin |
| Longing | cedar, scottish | sage, russian | wistful, homesick, lifting at the thought of outside |
| Brainwashed | cedar, deadpan | sage, very-light | mind-controlled: halting, flat, broken words ("Go...ing.") |
| Willing | echo, deep-warm | marin, deep-warm | calm, settled, glad not to choose |
| Blind loyalty | ash | coral | fervent, loud, instant: a sworn bodyguard's pride |
| Violent | echo, raspy | marin, raspy | hot and tense, about to snap, but obeying: growls and roars (Menacing stays cold) |
| Gagged defiant | ash | coral | muffles only: angry, jerky protests through the nose, a mocking snort-laugh |
| Gagged obedient | echo, deep-warm | sage, sweet | muffles only: gentle agreeing hums, "Mm-hm." |

- Voices: each gender's ten spread 3/4/3, so all 60 thrall sets sit at 9 to 11 a voice. Accents: 5 of the 20; cockney and southern left alone (near their cap of about 20).
- Directions that could trip a refusal (E-0365: "thrilled by violence" with a gore word was refused twice; Claude's): Violent is directed as "a volatile thrall", Content in slavery as "a contented thrall", the gagged as "a silenced defiant / obedient thrall ... lips pressed shut". Set ids keep the engine's names.
- Gagged: all 12 items are muffles with no vowel ("Mmph!", "Mm-mm!", "Mm-hm."), every cue begins "lips shut:" and gives the tune that carries the meaning. The gagged art is out of scope ("ignore the gagged arts").

**The four merc sets** (`merc-sets.py`, to E-0365's merc brief, appended to its `sets-men.json` / `sets-women.json` as point 1145's 13 were): brainwashed man (echo, deadpan) and woman (marin, deadpan), in the halting style; scary softie man (ash, raspy) and woman (coral, raspy), gruff and glaring, flustered on thanks ("...Thanks.", "D-don't look."). Note: the brainwashed archetype's own talk cue in `archetypes.json` still says "sweet and even, a little sing-song"; the voice now differs from it.

**The line pass over all 60** (`rewrite.py` CHANGES, each with its reason):
1. The rulings above: "Unchain me.", "Don't touch me.", "Don't push.", "Nice one.", "Course, guv.", "Course, Chief.", "Owe you.", "Freedom! At last!", "Lead.", "Ooh, it bites?", and objects a bed cannot be ("I'll treasure it.", "Splendid tool!", "Ooh, pretty!", "Pretty.", "A gift! For me?!", "Rough? Good!", "Heavy? Good!", "I'll guard it!"); Docile takes "Yes, master.".
2. A zero-context Opus reader (rules A to G, all 60 sets; it read the sheet and the JSON cold): 21 problems, all taken: quest lines that need the leader along ("With you?", "Just us?", "Together~", "Right behind you."), thanks lines about owning a thing ("Mine now.", "Huh. Mine?", "Like home.", "Finally, taste."), "Heavier, please!" (not every Job is heavy), workmates' banter ("Sure thing!", "No worries.", "Right you are."), "Tch. What?" (not a reply to work), and the masochists' hurt sounds and two cues that would be played as moans. Its borderline notes ("On it!", "Happy to.", "Bribe?") are left as they are.
3. A second fresh reader over all 60 and the four merc sets: 22 problems and 4 borderline cues, all taken: quest lines that need the leader along ("Lead on.", "Off we go.", "A date?", "Fine. Let's go."), "Oh, cute.", "Forever.", the masochists' breathy "Ah... more work?", a sultry "Mm~?", the gagged obedient's long warm thanks hums (now short nods: "Mm!", "Mhm, mhm."), and cues asking for rushed, trailing or soft delivery. Cue-only fixes leave a line's recorded clip as it is.
4. A third fresh reader, confirming: no line broke a rule; 23 cues ("soft" for a sound, a masochist "relishing the strain") fixed with its wording; `check-thralls.py` now flags "soft", "softly" and "barely there" in a cue.

**Sample sheet:** `sample-sheet.md`, all 60 sets as text; each set's state is read from the clips on disk (recorded; not re-recorded since the change, with the old line the clip still says; not recorded). Review page with every cue (`python3 build-sheet.py raw/page.html`): https://claude.ai/artifact/681Ny78XRzQAU67qWrTVnk

## The checks

`check-thralls.py` is E-0365's `check-sets.py` with every rule kept (ids, voice by gender, "adult" and 15 to 35 words in the direction, 1 to 3 words a line, 4 for Dramatic and Captured noble, no orders in job or quest lines, six sounds spelled in letters with no leading pause, 12 cues of 4 to 18 words, style tags and their wording, the banned words, race words) and these changes:
- reads the folder's own root (check-sets.py still reads the old `/home/irvan/airaider/` path; the merc sets were checked with a copy pointed at this folder) and the 30 dispositions and `GAGGED` from `archetypes.ts`, never a typed list;
- gagged sets: every item is a muffle (no vowel), the direction says the lips stay shut, every cue begins "lips shut";
- a thrall knows it is a thrall: a line demanding or bargaining for freedom (unchain, untie, let me go, free me, freedom, owe you), an order to the leader ("Lead.", "Don't push."), a hired hand's talk or a title (guv, chief, boss, "mistress", the SOP's ADDRESS list); the SOP's FIGURATIVE words;
- refusal-trip words in a direction or cue (violence, blood, kill, gag, bound, slave...).

**The run's changes** (Claude's): `run.mjs` reads `GAGGED` from the engine and acts every item of a gagged set as a sound ("a short muffled sound made with the lips pressed shut, through the nose, acted, never a word"), its check a transcript with no vowel; the word-for-word check ignores spaces, so a halting "Go...ing." said "Go... ing" passes. `clips.py stale --move` puts aside the clips whose line changed (to `raw/redo-first/<set>/<item>.<stamp>.*`, E-0365's place for first takes), so `run.mjs` voices only those; `clips.py check` is the clip check after a run (every item present, lines word for word, a gagged item no vowel, a line 0.25-3.0 s, a sound 0.15-2.5 s), `--move` puts failures aside for one re-roll. Port: `ONLY=<ids> node v5/scripts/port-voices.mjs`, then commit in `~/airaider/assets`.

## Cost

Measured in E-0365 on the full model: the 40 thrall sets cost $1.17 with their re-rolls (481 calls), **$0.029 a set** (about $0.0025 a clip). This run: the 20 new thrall sets and 4 merc sets (288 clips) plus the changed clips of the recorded sets, about $0.75 to $0.95. Run at CONC=2 (E-0365's CONC=6 hit the 200k tokens-a-minute limit).

## Result

**The line pass** ended clean: `check-thralls.py` and E-0365's `check-sets.py` (a copy pointed at this folder) report no notes on the 60 thrall sets and the four merc sets; 87% of thrall lines are 1 or 2 words.

**The recording** (2026-12-11, full `gpt-realtime-2.1`, one call per item, CONC=2):

| Step | Calls | $ |
|---|---|---|
| pilot: the four gagged sets | 48 | 0.111 |
| the rest: 16 new thrall sets, the 4 merc sets, and the changed clips of 22 recorded sets (`clips.py stale --move`) | 278 | 0.730 |
| Broken will, both sets whole again after the designer's ruling (`clips.py redo`) | 24 | 0.063 |
| one re-roll: brainwashed man "Yes. Work...ing." at 3.69 s | 1 | 0.006 |
| **all** | **351** | **0.91** |

- **Gagged:** 48 of 48 clips came back as muffles, every transcript a vowel-free hum ("Mmph!", "Mm-mm!", "Mhm, mhm."): the "lips pressed shut, through the nose" direction and the sound framing held, and nothing was refused.
- **Lines:** every line item word for word (the check now ignores spaces, so "Go...ing." passes); no refusal, no chatter, no timeout.
- **Lengths** (`clips.py check`, all 64 sets): two clips over 3.0 s ship as they are: brainwashed man "Yes. Work...ing." 3.39 s after its one re-roll (the halting pauses are the line), and Dramatic woman "Again?! Woe!" 3.01 s (recorded 2026-11-17, unchanged).
- **Ported** (`ONLY=<ids> node v5/scripts/port-voices.mjs`, 46 sets): 345 full sets, none partial (285 merc, 60 thrall); committed in `~/airaider/assets` de28372b. With point 1385 a thrall plays job, quest and thanks like a merc.
- **Not re-voiced:** items whose line stayed the same keep their 2026-11-17 clips, including those whose cue or direction was reworded (Fearful, Longing, Resigned, Shy, Docile, Menacing); a later re-voice of a whole set picks the new wording up (`clips.py redo <ids>`).

## Verdict

The merc voice-set system covers thralls with no new format: 30 dispositions x 2 genders, recorded for $0.91 in this pass, gagged dispositions as pure muffles. The weak spot was the writing, not the voice: three cold reads found lines tied to one situation (a quest without the leader, a thanks that cannot fit a sick bed) and cues the model hears as quiet or as moans; the checker now flags the cue words. The designer listens next.
