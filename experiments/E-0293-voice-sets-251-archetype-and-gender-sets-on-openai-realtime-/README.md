---
id: E-0293
title: voice sets: 251 archetype and gender sets on OpenAI realtime mini (D-0761 option A)
date: 2026-11-16
status: done
type: lab
question: Can all 251 archetype x gender voice sets (D-0761 option A) be voiced and cut cleanly in one take each on gpt-realtime-2.1-mini, and do the sets sound distinct?
verdict: "Yes on full gpt-realtime-2.1 (D-0781): 245 of 251 sets pass the cut check within four takes for $12.23; 6 ship with a few silent clips; distinctness is the designer's ear (listening page)"
decisions: [D-0761]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0761 (accepted, option A): a pre-made voice set per archetype and gender, picked by the merc's archetype; each set is job x2, quest x2, thanks x2 and six wordless sounds (base, happy, angry, surprised, hurt, attack). The designer kept OpenAI (verbatim): "ok lets keep using openai for now then." Method from E-0291 (one take, cut by word timings, sounds by silence). Two Opus writers write the sets (`writer-brief.md`; inputs `sets-men-in.json`, `sets-women-in.json` from `v5/src/engine/data/archetypes.json`: 125 men, 126 women). `run.mjs` voices, cuts and checks. What would change our minds: many sets failing the cut, lines dropped, or the designer hearing sets on the same voice as the same person.

## Setup

**Sample round, 2026-11-16 (8 sets: tsundere, genki, gentle giant, grump men; tsundere, genki, onee-san, ice queen women; 1-to-3-word lines):**
- First cut (word timings only): mini 4 of 8, full 3 of 8. Causes: stutters ("W-whatever" heard as "Whatever"), unusual words ("Ara ara" heard as "Ah-da", "Otter"), mini reading the sound labels from the instruction aloud ("Neutral. Happy. Angry..."), sounds running together.
- Silence alone does not separate items either: the 11th and 12th longest quiet runs are close in most takes.
- Cutter fixes in `run.mjs`: stutter-proof, fuzzy word match (prefix or edit distance 1 to 2); a run of k missed lines between found ones (or the start) is cut from that stretch at its k-1 longest quiet runs; trailing missed lines join the sound tail; no label list in the instruction. `RECUT=1` re-cuts saved takes without a new voice call. Recut: mini 6 of 8, full 4 of 8.
- Full model with "a long two-second silence between items" (`GAP`, folder `raw-full-gap`): **7 of 8**, $0.026 to $0.043 a set; the failure (onee-san) opened with a spoken preamble, caught by the clip-length check (job-1 8.3 s). Plan: flagged sets get another take.

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

**State at the designer's /compact (2026-11-16):**
- The set format (D-0761): job x2, quest x2, thanks x2, each a grunt or 1 to 3 words; six wordless sounds (base, happy, angry, surprised, hurt, attack); a director-style `direction` naming the trope; 12 per-item `cues`; a `style` array from the approved toolbox (brief section ADDED 4).
- The approved toolbox (the designer's ear, full model): accents Cockney (excellent), Southern (very good), Scottish, Australian, Russian, UK / posh UK; slow (excellent); very fast only with the explicit auctioneer wording (weak: ash's speaking time 2.46 → 1.8 s, coral's barely moved; `E-0291 timbre3.json`); raspy and smoker on men only. Rejected: hoarse, screams, fast talker, Irish, New York, French, Italian, German; booming, reedy, bright; most quality words.
- Reply rule (brief ADDED 5; the designer on "Stay close, dear.": "this is BEING assigned to a quest"): every line is the merc's reply to the leader's action (given a job, picked for a quest, given a gift), never an order or advice to the squad. About 105 quest lines failed it ("Keep up!", "Behind me!", "Follow me."); both writers were sent ADDED 5. After compaction, check with a scan for orders in quest lines (stay, careful, keep up, behind me, follow, formation, move, lead) before building the plan page; "Let's go!" as eager acceptance is fine.
- Toolbox applied (ADDED 4): men 44 of 125 sets with an accent (cockney 8, southern 8, posh-uk 7, scottish 6, russian 6, australian 5, uk 4), slow 14, very-fast 7, raspy 13, smoker 5; women 45 of 126 (cockney 8, southern 8, scottish 6, australian 6, russian 6, posh-uk 6, uk 5), slow 13, very-fast 6; the women's 144 padded cues rewritten.
- Writers: two Opus agents are applying ADDED 4 to `sets-men.json` (125) and `sets-women.json` (126) in place; their build scripts are in the scratchpad (`e293-men-writer/`, `e293/`). The coordinator's edit to sets-men.json ("kiddo" → "champ", "kids" → "the whole squad") must survive.
- **Next, as the designer asked ("pls draft a plan for each (archetype, gender) combination what words you want to say, who is voicing them, specific voicing instructions, and eta price with batch api"):** when the writers finish, check both files (ids, voices by gender, 1 to 3 words, 12 cues, style tags and wording, banned words), then publish a plan page (all 251 sets: archetype, gender, voice, style, direction, the 12 items with cues) with the price: no Batch API for realtime speech (OpenAI's Batch table has no speech rows); full model about $0.035 a set, 251 sets about $9, about $11 with redos (mini about $3.50); run time about 30 to 40 minutes at 4 sets at once. Run only on the designer's go: `GAP="long two-second" RT_MODEL=gpt-realtime-2.1 RAW=raw-full-gap node run.mjs`, then redo flagged sets (`node run.mjs <ids>` with REDO=1), then the designer listens.
- Voice page (all tests): https://claude.ai/artifact/PWfteAra7oVyiwdYPKB6Xo (scratchpad `voice-page/`).

**Check and plan page (2026-11-16, after /compact):** `check.py` (ids against archetypes.json, voice by gender, 1 to 3 words, six sounds, 12 cues, style tags and their wording in the direction, banned words, orders in job and quest lines) passes all 251 sets: ids complete, voices 41 to 42 each (men ash, echo, cedar; women coral, marin, sage). Its 19 notes were stutters counted as words ("N-not for you!") and acceptances like "Lead on, love." or "Count on me."; two real lines fixed in sets-men.json: psycho quest "Screaming? Yay!" -> "A fight? Yay!", bully job "Move." -> "Pfft. Fine." (cue "rough and dismissive, a grudging shrug"). Plan page with all 251 sets, the price and the open question on reaction quest lines: https://claude.ai/artifact/NHFEaZt8hZ1rMs4Bmv5uL7 (scratchpad `voice-plan/`, `build.py` + `tpl.html`). Waiting on the designer's go and the answer on reaction lines.

## Result

**Cheesy pass (2026-11-16, the designer: "do a cheesy pass ensure that cheesy is only in character ones like chuunibyou ... only in appropraite characters"):** two Opus writers made 69 lines plain (men 30, women 39, about 5%) and rewrote their cues; theatrical lines stay only where the archetype's own text is theatrical (chuunibyou, showman, braggart, narcissist, kamidere, himedere, ojou-sama, hot-blooded, mad scientist, mood swinger, zealot, crusader, paper tiger). Examples: knight templar "Purge the wicked." -> "Wicked ones? Good.", proud warrior "For glory!" -> "Rightly so.", zen master "The road waits." -> "Yes. Alright.". Commit 8fb24abe2.

**The run (full gpt-realtime-2.1, `GAP="long two-second"`, `RAW=raw/full`, CONC 4):**

| Step | Sets | Passed after |
|---|---|---|
| first take | 251 | 187 (74%) |
| silence trim added to the cutter, re-cut of every saved take (`RECUT=1`, no new voice call) | 251 | 195 |
| second take of the flagged | 56 | 237 |
| third take | 14 | 242 |
| fourth take | 9 | 245 |

- Spend: $12.23 for all of it (cost.json since 2026-11-15T18:46Z), about $0.035 a take; whisper-1 alignment is in that. No Batch API for realtime speech, so it ran direct (about 45 minutes in all).
- The trim: line clips ran to the midpoints of the two-second gaps, so a slow line read as 3.5 to 4 s of clip with up to 2 s of silence; trimming to the voiced stretch (0.06 s lead-in, 0.15 s tail) passed 8 more sets for free and tightened every clip.
- Flags were mostly the tail of sounds splitting into five parts, not six (the model runs "Ngh! Hup!" together or drops one), a line with a spoken extra (flatterer man added "ha!" after every item; mercenary professional man trailed into Japanese once), and a few genuinely slow lines over 3.5 s.
- **Six never passed** (blood knight man, delinquent man, flatterer man, masochist man, nerd woman, workaholic man). They ship partial (`scripts/port-voices.mjs`): every line clip whose own check passed, the sounds only when the tail split into six; the rest stay silent in the game (`public/audio/voice/voices.json` lists them).
- In the game: 2,983 clips, Opus 96 kb/s, 47 MB, each set peak-normalised to -3 dBFS. GUI check `v5/test/gui/voice.mjs` passes (the Merc card's bubble asks for its set's base clip; audio/ogg, HTTP 200).
- Listening page (each set's twelve takes in one file beside its direction and cues): https://claude.ai/artifact/NHFEaZt8hZ1rMs4Bmv5uL7

## Verdict

One take per set on the full model, cut by word timings plus a silence trim, gives a usable set for 98% of the 251 within four takes, at $12. The cutter, not the voice, is the weak point: a set whose sounds run together keeps failing on retakes. Wired into the game by D-0785. Whether the sets sound distinct and right is the designer's call on the listening page; re-rolls go one set at a time (`REDO=1 ... node run.mjs <id>`, then `node v5/scripts/port-voices.mjs`).

## Next

Optional. The follow-up it suggests.
