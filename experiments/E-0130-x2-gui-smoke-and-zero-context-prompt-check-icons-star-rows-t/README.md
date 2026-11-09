---
id: E-0130
title: X2 GUI smoke and zero-context prompt check: icons, star rows, the multi-pull result screen, the careful reveal
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Does the real GUI match the approved E-0127 mock (icon chips with tooltips, star rows, strength badges readable in greyscale, a multi-pull result screen with ticket tags, a careful single reveal) at 1366 and 420 px, and does every AI prompt that carries leans parse for a zero-context reader with the leans as given facts?
verdict: yes after two fixes: the card faces' CSS class collided with the game's portrait class (renamed), and the quest call's find leans read ambiguously (split into what the find is and what it is known for)
decisions: [D-0473]
commit:                   # the X2 commit
---

## Question

The designer approved the E-0127 mock; X2 builds it in the game. A failed step, a console error, a screen that breaks at 420 px, badges that read only by colour, or a prompt a zero-context reader misparses would mean the build does not match.

## Setup

- Saves: `npx tsx v5/test/gui/pull-save.ts <scratch>` (week 30, Smithy and Market; eight Unknowns from a plain recruit to a 4★ quality plus two materials; one Guaranteed 4★ recruit; a Reward with three drops).
- `AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort`, AI off, `/ai/` aborted; `node v5/test/gui/pull.mjs --dir <scratch> --out <scratch>/shots`.
- CLI: `do rvall` and a single `rv` on the same saves.
- Prompts: `npm run -s cli -- prompts`; each of quest, recruit, recruit-captive and material fed whole to `claude -p --model opus` with "no context: explain every input fact and output field, list the given facts, list what is ambiguous".

## Result

- First smoke: every check passed, but the screenshots showed the result cards collapsed and overlapping: `.face` was already the game's portrait class (56 px square). Renamed to `.pface`; the rerun's shots (1366 px, 420 px, greyscale) match the mock: tickets as icon chips with strength badges and star rows, the italic flavor line, the Icon key (100+ items), eight face-down cards tagged "Ticket #n", flipped cards "From ticket #n" with promised chips ticked or struck, the best card last and lit, the summary strip; the careful reveal's steps with the floor odds (a Guaranteed 4★ Berserk lean: 4★ 64.1%, 4½★ 25.6%, 5★ 10.3%, landed 4★); the Market's pull; the Reward's three drops as one pull; the Forge's star rows. No horizontal scroll at 420 px; no console errors. In greyscale the shield, three-quarter pie and dashed two-fifths pie read apart.
- Zero-context readers: recruit, recruit-captive and material list the leans' facts (known skills, fighting style, race; a Material's element, look, Type and Skill lean) as given. The quest call's "a fine recruit known for Doctor (wounds and sickness), wolfkin" was read as a skill named wolfkin and, once, as a third find. Fixed by splitting a find's Trait leans into what it is ("a fine wolfkin recruit (a woman) known for Doctor (wounds and sickness)") and separating finds with semicolons; the re-read names two finds with every fact right. The readers' other notes on the quest call (two-of-two check picks, "foes nobody can name" yet named, a hook and title vague on the prize) predate X2 and are left for the prompt owner.
- Review fix (X2 review): the zero-context check had asked only whether readers parsed the given facts, not whether the output could add one. The quest call's drops line said "Call a person by their trade or their look", and an Opus reader (`claude -p --model opus`, asked what facts the drops could add) found it invites a trade, gender, build or scar the find lacks. Rewritten to "shaped "a [clothing or wrapping] [the find in its given words] from [a spot there]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade." The re-read: a trade only from "known for", other facts "unlikely" outright; clothing can still hint (flavor, D-0467 checks only contradiction). Its own sample lines: "a hooded common recruit from the slag heap", "a shawled wolfkin healer woman from the lower ledge". The template fallback lines were fixed in the same pass: a ticket with no Guaranteed lean read "a scarred deserter" or "a quiet wanderer" (trait names); now plain nouns, and a test checks no template flavor names a trait, skill, background, race, gender, Type or quality other than its own lean's.

## Verdict

The GUI matches the approved mock; the lean facts reach the AI as given facts. D-0473 records the readings.
