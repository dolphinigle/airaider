---
id: E-0534
title: raid events: 25 raids by raider type with texts and pictures
date: 2026-12-16
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do 25 written raid events, five for each raider type with four pictures each, give the raid a picture and enough variety?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, verbatim: "raiders by the gate should be an event, with its own image. it should have LOTS of variations depending on which enemy raids your fort. only neutral enemies with no weakness can raid your fort. i want about 20-30 events for this, eg say theres 6 factions eligible, then 5 each" (D-1103 point 1594). The raid was one fixed headline ("Raiders Sighted", always Bandits) with no picture. Does a raid event a raider type (five each), drawn in E-0516's event style, read as varied and fit the raid?

## Setup

- **Raiders:** the foe types with no Resist and no Weak in `v5/src/engine/data/foes.json`: Bandits, Slavers, Soldiers, Tribesmen, Beasts. Unknown has none listed but is dealt a pair each quest and borrows other types' sheets, so it is out (Claude's reading; 5 types, so 25 events, not 30).
- **Texts:** `raids.py` (written by Claude in the samples.md plain voice): each event a picture tone, the AI's one-line description, four news lines (E-0527's form: past tense, 15-35 words, no numbers) and four takes in the castless order of point 1586 (men only, women only, mixed, mixed), each a title and a scene.
- **Build:** `python3 build.py` writes `v5/src/engine/data/raid-events.json` (the engine's) and `prompts/<ID>-t<k>.txt` (E-0516's prompt form, its lines read verbatim from E-0516 `pics/prompts_all.py`: frame, scene + gender line, beastfolk rule, people line by tone, style, style reference). Its check: five events a type, four news lines of 15-35 words with no digits, scenes of 25-90 words.
- **Pictures:** E-0516's `pics/draw.sh` (Codex on the ChatGPT plan, the style reference attached) with `PROMPTS=../../E-0534-…/prompts`, then E-0516 `pics/convert.py` to `~/airaider/assets/v5/public/img/events/<ID>.webp`. Pilot: one picture a raider type plus one (RA-001-t1 Bandits, RA-007-t3 Slavers, RA-011-t2 Soldiers, RA-016-t1 Tribesmen, RA-022-t3 Beasts, RA-014-t4 Soldiers); the other 94 after the designer reads the pilot.
- **Engine:** `v5/src/engine/events/raids.ts` (the raiders by hash of the seed and week; the headline: an event of theirs by hash, its take by point 1586's rule, a news line by hash, a Why line); `events/threats.ts` threatStart and announce; `quest/board.ts` makeThreatQuest fights the raiders. `test/raid-events.test.ts`.

## Result

Pilot drawn: 6 of 6 pictures, 1536x1024 (418-505 KB webp). Not yet read by the designer.

## Verdict

Pending the designer's read of the pilot.

## Next

The designer reads the six pilot pictures and a few texts; then draw the other 94 takes (one at a time beside E-0516's run, or queued into it).

## Round 2 (2026-12-16): the raiders themselves, not the gate

The designer on round 1's six pilots (artifact, https://claude.ai/artifact/Ae5oKVYatqWzwKDUreoEHs): "for raiders at the gate, the direction feels wrong. do NOT always show the fort, vary it. for example, say a bandit attacking. can just make an art of the bandits rampaging. things like that" / "pls redo the artifact". `round2.py` holds one idea a line for all 25 events (a different place each: a farm, a forest road, a bay, a pass, a bridge, a market, a vineyard ...) and ten written out and drawn (`prompts-r2/`, two a raider type, E-0516's `draw.sh` on the subscription): the raiders in the act, the news saying what they did and that they are coming. Haiku's look: no mistake on a main figure; three have a small castle or walled town far off. Same artifact link, replaced (`artifact/build.py`). **Waiting on the designer's word** before the other 15 events, the four takes each and the engine's data; the game still carries round 1's texts.

## Round 3 (2026-12-16): all 25 events, mid-attack

"yup those are a lot better. then left ones in particular are better. ok ill trust u go ahead" (D-1103 point 1601). `raids3.py` holds the 25 events and their 100 takes (title, news line, scene); `build3.py` checks them (15-35 words a line, 50-95 a scene, adults only, no fort in a scene, no title twice) and writes the engine's data and `prompts3/`; `draw3.sh` draws them two at a time on the subscription and converts each to `~/airaider/assets/v5/public/img/events/RA-*.webp` (log `raw-3/draw-3.log`; run it again to resume). Ten takes are round 2's pictures. Round 1's `raids.py`, `build.py`, `prompts/` and round 2's `prompts-r2/` are history.

**Done 2026-12-16 03:38:** 100 of 100 drawn and in the game, none failed or refused; not looked at one by one (the designer's rule for event pictures), pushed to the assets repo.
