---
id: E-0365
title: voice sets: one realtime call per line vs one take cut, mini and full
date: 2026-11-17
status: done
type: lab
question: Does voicing a set one realtime call per line or sound (no cutter) beat one take chopped, on price and on sound, on mini and full?
verdict: "Per item costs the same as one take (mini $0.011, full $0.035 a set), needs no cutter and no whole-set retakes; full said 96 of 96 items clean, mini 94 of 96 (each fixed by a $0.001 one-item re-roll); the designer: per entry is DEFINITELY better, raspy etc clearer; redo all on full"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (verbatim): "previously for dialogue we ask ai to generate verything then chop things up. in practice, these feels very weird, probably the chopper is bad. so try picking a voice then making it several calls instead, one for each line/grunt. then compare the price, and for quality just open an artifact with both so ill be the judge." and "do try on both the mini and the ful version". What would change our minds: per-item calls costing much more (instructions repeat in every call), or one set's twelve calls sounding like different people.

## Setup

- `run.mjs`: E-0293's sets (`sets-men.json`, `sets-women.json`, unchanged: voice, direction, lines, cues). One fresh realtime session per item: instructions = the set's direction + that item's cue ("Say only the line the user gives, exactly as written, once"); the user message is the item alone. The clip is trimmed to its voiced stretch (E-0293's trim). Verbatim check from the model's own transcript (no whisper).
- Models: gpt-realtime-2.1-mini and gpt-realtime-2.1, same E-0293 prices. `RT_MODEL=... node run.mjs <ids>`.
- 8 sets: tsundere, grump, blood knight, flatterer, masochist (men); genki, onee-san, nerd (women). Four of them (blood knight, flatterer, masochist, nerd) never passed E-0293's cutter in four takes.
- Compared against the shipped one-take clips, `E-0293 raw/full/cut/`. `build-page.py` + `page-template.html` build the listening page (each set and method peak-normalised to -3 dBFS, mp3 embedded).

## Result

| Method | $ a set | Clean items |
|---|---|---|
| one take, cut (E-0293, full) | $0.036 a take, $0.049 a set with the 1.3 takes sets needed | 4 of the 8 sets fail the cutter (missing or overlong clips) |
| one take, cut (mini) | $0.010 a take | (E-0293 sample round) |
| per item, mini | $0.011 | 94 of 96: masochist "Does it hurt?" was answered as a question (7.4 s of chat), nerd "Field trip!" ran 10.6 s; one re-roll each fixed both ($0.0017) |
| per item, full | $0.035 | 96 of 96 word for word, every line under 3.5 s and every sound under 2.5 s |

- Per item costs the same as one take: the audio output dominates, and per-item clips carry no two-second gaps, which offsets the repeated instructions. For 251 sets: about $8.70 full, $2.80 mini.
- A bad item is re-rolled alone (about $0.001 mini, $0.003 full) instead of a whole set's take.
- Listening page: https://claude.ai/artifact/Rkc6EQuUiEA8j9Htzg7Ysp. Whether a set still sounds like one person across twelve calls is the designer's ear.

## Verdict

On price and reliability, per item wins: same cost, no cutter, item-level re-rolls, and the full model got all 96 items clean, including the four sets the cutter never fixed. Mini is a third of the price but went off-script twice in 96 (once it chatted back). Sound quality waits on the designer's listen.

**The designer's verdict (2026-11-17, verbatim):** "ok per entry is DEFINITELY better. in particular, things like raspy etc is a lot clearer here. ok lets redo them with full, and probably we want to also add voices for thralls too." Next: review the style toolbox now that the qualities carry (the designer asked for the list and suggestions first), then the 251-set redo per item on full, then thrall voices.
