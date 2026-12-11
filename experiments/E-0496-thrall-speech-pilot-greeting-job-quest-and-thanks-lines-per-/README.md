---
id: E-0496
title: Thrall speech pilot: greeting, job, quest and thanks lines per disposition, dealt by hash with no AI call
date: 2026-12-11
status: done
type: lab
question: Can a written pool keyed by disposition x kind (greeting, job, quest, thanks) give every thrall plain, in-character lines for the player's actions, with the two gagged dispositions in muffles only, at the SOP's v6 bar?
verdict: Yes - 30 dispositions x 4 moments x 20 lines (2,400) in character, thralls speak as thralls, gagged lines muffles only, Brainwashed flat and broken, Broken will faint and stuttered, and clever lines struck by zero-context readers through a drop list the tool reads (1,116 struck, every key topped up to 20); $2.42 of writing
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Thralls say nothing when the player acts on them: no greeting, no line when given a job, sent on a quest or thanked (D-0613: barks are mercs only; `barkOf` and `greetingOf` in `v5/src/engine/quest/dialogue.ts` return '' for a captive or a thrall). The designer, 2026-12-11: "thralls are still missing greetings, text when they are sent on quests, etc?" Claude's plan of 2026-12-09 (docs/now/4.md): a `thrall-speech` pool keyed by disposition x kind, dealt by hash with no AI call, as the merc greetings pool (E-0474).

The 30 dispositions: the 20 thrall-table temperaments (D-0861, E-0358 `temperaments.json`) and the ten captivity ones (D-1103 point 1383, E-0467 `captivity.md`). The two gagged ones speak only in muffles (the designer: "their \"voices\" are just muffles"). A thrall may call the leader "master" (the designer: "i think master is fine then. master still kinda work for mistress").

This pilot writes about 20 lines per disposition x kind and reads them for quality and cringe (samples.md section 3 step 5). It fails if the lines read as one voice across dispositions, if they turn sexual, clever or quotable, if "master" lands on every line, or if the gagged lines carry words. The designer reads the pilot before any bulk run or wiring.

## Setup

- **Spec:** `thrall-speech` in `tools/pools/specs.mts` (exp E-0496): keys = the 30 dispositions (`TEMPERAMENTS` there; the brief is the captivity gloss from `CAPTIVITY_DISPOSITIONS` in `v5/src/engine/roster/archetypes.ts`, else the E-0358 splash face and the first six archetypes of that temperament); one call a disposition writing all four moments tagged (`job | line`), so the writer sees them side by side. Pilot size 80 a disposition (20 a moment), asked 100. The writer prompt verbatim: `prompt.md` (`render.mts`).
- **Run:** from `v5`, `npx tsx ../tools/pools.mts write thrall-speech --tag p<N> --nothink` (Sonnet through the subscription, thinking off, four at once). Raw answers in `raw/thrall-speech/<tag>/` (gitignored).
- **Code checks** (on top of the pool tool's spoken-line filters `FIGURATIVE`, `ADDRESS`): one to twelve words, 80 characters; no gender for the speaker or the leader (`THRALL_GENDERED`: he/she/his/her, mistress, handsome…); `NOT_THRALL` (the designer's ruling below: no unchain/untie/let me go, no restraint named, no pay or wages); the two gagged dispositions keep only muffles (`MUFFLE`: letters of muffled sounds, no real word), every other disposition never a muffle-only line.
- **Tools here:** `stats.py <tag>` (lines a moment, "master" share, first words), `dropped.mts <tag>` (what the checks dropped and why), `orders.mts <tag>` (lines telling the leader what to do), `sheet.mts <tag>` (writes `pilot.json`, the kept lines, and `sheet.md`, four a moment per disposition).
- **Rounds:**
  - p1: the first brief.
  - p2: the designer's ruling (2026-12-11, verbatim: "\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls") put in the brief with the quote, plus Claude's three class fixes from the p1 read: job lines fit any job, thanks lines fit a sickbed and a gift alike, and no restraint is named (the art decides restraints, D-0861; Masochistic's brief drops the art gloss's "collar").
  - p3: one sentence more, on orders: "the leader decides, so they never tell the leader what to do, where to stand or when to go".
  - Broken will rewritten under p3 with the designer's ruling (2026-12-11, verbatim: "broken will is incorrect. they should be like few words, words are hard. E.g., Y-yes... \"W-work...\"") in its brief (`BROKEN`): one to three words, a stuttered first sound, trailing off, faint and frightened, never Brainwashed's calm drawn-out pauses. The pool's line checks took it as written (one line dropped, "Wh-what's the... price?", by the pay filter; nothing loosened); the first lines sit in `raw/.../p3/broken-will.pre-ruling.json.bak`.
  - **The clever-line pass** (the designer, 2026-12-11, verbatim: "remove the clever lines, clever bad"): the rule went into the brief with the quote ("Plain lines a real person would say, never clever… no jokes, punchlines, wit, irony or one-liners; a threat or a complaint is said straight"). Every line that passed the code checks, uncapped (`pools.mts dump --uncapped`), went to fresh zero-context Opus readers with one shared criterion: clever (a joke, punchline, wit, irony, quotable or dark quip, stock line, written for effect), suggestive past a teen rating (Charmer's "Lock the door behind you and stay a while."), or an object acting as a person. Three readers for p3 (`read-1..3.json` → `marks-1..3.json`), two for the top-up t1 (`read-t1a/b` → `marks-t1a/b`), one for t2. `drops.py` merges the marks into `drop.json` (each mark checked against the candidates: none missing), and the pool tool reads it before the cap (spec `drop`, in `show`, `merge` and `dump`), so a re-merge keeps it. Keys left under 20 were topped up by writing their dispositions again with the tightened brief: t1 for 16 dispositions, t2 for Menacing, Resigned and Dramatic; each top-up read the same way.
  - Brainwashed rewritten under p3 with the designer's ruling (2026-12-11, verbatim: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing.") in its brief.

## Result

**The pilot (p3, topped up from t1 and t2, the drop list applied):** 30 dispositions x 4 moments x 20 lines = 2,400, every key full: greeting 600, job 600, quest 600, thanks 600. `pilot.json` is every kept line and the source the engine's pool copies (`sheet.mts`: p3 first, then t1, then t2, one line once, 20 a moment); `sheet.md` four a moment per disposition.

**The clever-line pass:** the readers struck 1,116 lines over all rounds: p3 654 of 2,929 (22%; Charmer 56, Menacing 59, Cheerful survivor 50, Captured noble 50, Resigned 47, Schemer 47, Dramatic 45; Broken will 0, Brainwashed 5), t1 336 of 1,560 even with the clever rule in the brief (Menacing 59 of 94, Dramatic 54, Schemer 41), t2 126 of 288. So the brief alone does not stop Menacing's and Dramatic's quips; the reader and the drop list do. Struck, for example: "How kind. I'll kill you last.", "I broke the stool. It was looking at me.", "Taking your mad dog out, are you?", "I'm not blushing. It's hot in here." (in five dispositions), "Careful, or I'll start liking it here." (five), "As your thrall, I obey. As a legend, I object.", "I'll watch your back. I know exactly where it is." Kept, for example: Menacing "I like it when you visit. It gets so quiet down here.", "I'll kill whoever you point at, master."; Charmer "Locked up all day, and you're the best part of it.", "If I fight well, will you be impressed?". Left: a few near-repeats where p3 and t1 meet ("Come to check on your favorite thrall?" / "Come to look at your favourite thrall?"); the dedupe takes exact repeats only.

**Earlier, p3 before the pass:** 2,398 kept of 2,992 written.

**Spend** (API price, Sonnet at $2 / $10 per million, run on the subscription, thinking off): p1 $0.63, p2 $0.66, p3 $0.67, the Brainwashed and Broken will rewrites $0.03, top-ups t1 $0.36 and t2 $0.07: **$2.42** for the writing, about 23 output tokens a line; plus six Opus reader agents (about 415k tokens on the subscription). The bulk at 100 a moment (size 400) would be about $3.

**Measures** (`stats.py`, `dropped.mts`, `orders.mts`):
| | p1 | p2 | p3 |
|---|---|---|---|
| "master" in lines | 173 / 3000 (5.8%) | 191 / 2991 | 230 / 2992 (7.7%) |
| "master", most / least | Perfectly trained 22, Content in slavery 14 / Defiant 1, Resentful, Violent, Unruffled, Captured noble 0 | | |
| lines dropped by the code checks | 17 | 15 (after the filter fix) | |
| lines telling the leader what to do (rough regex, counts "Don't expect…" too) | | 88 | 59 |
| the format example ("Where do you want me?") copied | 1 | 0 | 0 |

**Claude's cringe read** (every kept p1 line, every p2 line of the eight hardest dispositions, the captivity ones in p3; faults fixed by class, never by the one line):
- p1, **job lines named a job** ("The kitchen? Good, I can make your favorite.", "Laundry! I'm getting good at folding."), but the engine deals one line for any job: brief now says a line names none. Fixed in p2.
- p1, **thanks lines fit only the bed or only the gift** ("I feel better already", "No giving it back now"): brief says a line names neither. Fixed in p2.
- p1, **restraints named** ("Take these locks off", "These chains? I'm keeping them.", "Your collar's crooked") where the art may draw none (D-0861): brief and `NOT_THRALL` filter. Fixed.
- p1, **hired-hand talk and freedom** ("Do I get paid?", "Danger's extra. We can discuss the price", "One of these days I'm walking out that gate"): the designer's ruling ("\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls"). After it (p2): "You own me. Doesn't mean I have to smile.", "Of course. Give the thrall the rotten work.", "Why bother? I'm just your thrall."
- p2, **orders to the leader** ("Move. I can't work with you in the way.", "Go bother someone who likes you."): one sentence in p3; what is left is mostly complaint ("Don't stand there watching me.").
- p1-p2, **Menacing quips**, punchlines that read clever ("How kind. I'll kill you last.", "I owe you a body"): a plain-threat sentence went in at p2; Menacing still leans to dark one-liners. It is the disposition (a calm, chilling smile; affably evil, sadist), so left to the designer's read.
- **Charmer innuendo**, at the edge of teen-rated ("Lock the door behind you and stay a while.", "Someone has to keep you warm."): flagged for the designer.
- **One motif across dispositions:** "I'm not blushing. It's hot in here." in Defiant, Captured noble and Resentful (the tsundere stock line). A bulk cross-key duplicate check would catch it.
- **The code filters caught the right things:** "Come sit. I don't bite unless asked nicely." (figurative), "Hey, boss!" (address), "If my mother could see me now, she'd faint." (gendered). Two filter faults fixed: "pay attention" and "Let me go first" were dropped by over-broad words, and the gagged muffle alphabet missed k, a, b, l ("Khhmph!", "Hrraaghmm!").
- **Gagged:** all 160 lines are muffles, the mood in the letters and punctuation: defiant "MMPH MM MMMF!", "Rrgh! Mmph!"; obedient "Mm-hm.", "Mmph?! ...Mm-mm."
- **Brainwashed** after the designer's ruling ("brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing."): "Go...ing.", "Ser...ving. Always serving.", "Yes, master. Yes, master.", "Good. ...Good. ...Good." The p3 lines before it are kept as `raw/.../p3/brainwashed.pre-ruling.json.bak`.

## Verdict

A disposition-keyed pool, one call a disposition with its four moments side by side, gives every thrall plain, in-character lines at about a cent a disposition. The faults came in classes and three were the brief's (a job or a gift named, a restraint named); the designer's ruling (thralls know they are thralls) went into the brief and fixed the hired-hand and freedom talk. Ready for the designer's read; the bulk and the wiring wait on it (D-1103 point 1387).

## Wiring plan (not built; after the designer reads the pilot)

Claude's plan, tracing to D-0625/D-0626 (the merc barks), D-0784 (a Patient bed says the thanks line), D-1103 points 1124/1374 (thralls quest), point 1141 (the stored disposition) and point 1383 (the 30 dispositions, the gagged muffles, "master"). It amends D-0613 ("just dont have dialogues for captives") for thralls only, on the designer's 2026-12-11 ask; captives in the pens stay silent.

- **Data:** `v5/src/engine/data/pools/thrall-speech.json` (`pools.mts merge thrall-speech`), keys `<disposition>/<moment>`, 100 a moment after the bulk (size 400).
- **Deal:** by hash, no AI call and no `s.rng`. A moment line: `hashPick(\`${m.id}:${s.week}:${on}\`, pool[\`${dispositionOf(m)}/${on === 'gift' ? 'thanks' : on}\`])`, the merc bark's own key. The greeting: `hashPick(\`${s.seed}:${m.id}:greeting\`, pool[\`${dispositionOf(m)}/greeting\`])`. The player changing the disposition changes the lines at once (they are dealt, not stored). Same text with the AI on or off: the pool is the text (the SOP's "lines.job / quest / gift … the engine deals a line each time, no AI").
- **Where each shows** (`v5/src/engine/quest/dialogue.ts`; both UIs through the existing `bark` event and card line). Point 1385 already fires `bark` for a thrall given a Job, a Patient bed, a squad place, a loan or a relic, with `line: ''` (its voice clip only) "until the thrall text pool (E-0496) lands": the wiring fills `line` and `text` from the pool.
  - job: the Jobs screen's assign (`base/actions.ts`); quest: the squad picker's add (`quest/index.ts`) and a loan (`contracts/index.ts`); thanks: a Patient bed and a relic placed (both already `'gift'`, the pool's `thanks`).
  - greeting: `greetingOf` deals it for a thrall, and `mercCardLine` shows it as the thrall card's speech bubble (GUI `Merc.tsx` SpeechBubble, text UI `roster.ts` card line). Claude's: the card is where a thrall greets, since a thrall has no met card.
  - GUI: the bark bubble with the thrall's face, and the clip from its thrall voice set (`speak` by `voiceSetOf`; the sets are E-0494's). Text UI: `💬 Name: “line”`, already printed for every bark with text.
  - Gagged: the text is the muffle; nothing else changes.
- **Not in scope:** thralls' lines in the quest and report AI calls (they already speak there through the disposition in the speaker's tone brackets, E-0465); the edit panel's line overrides for thralls (`MercArt.tsx`, `cli/unitart.ts`) follow later if the designer wants them.

## Next

The designer reads `sheet.md`; then the bulk (size 400, 100 a moment, `--nothink`), merge, wire as above, and the SOP registry row.
