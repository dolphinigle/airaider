---
id: E-0770
title: The voices of everybody but mercs and thralls: envoys, enemies, curio people and cheers
date: 2026-12-31
status: running
type: research
question: Which voices of v6 are still to make besides those of the mercs and thralls, how many, and what does each of them need?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 4082: list what is left of the voices, put it into the core document, show the designer the main to-dos.

## Setup

- Read: [voices.md](../../docs/design/voices.md), [sound.md](../../docs/design/sound.md), v6-todo, FT-176 to FT-179, the module pages, E-0725, E-0748, E-0751, E-0754, E-0758.
- `count.py`: who is a person, a monster in human shape, an animal or a thing, from the enemy tables (E-0654 `table/`), their cries (E-0758 `sounds/`) and the curio tables (E-0676 `final/`); then voices, clips and price of the plan at its end.
- `page.py`: the page, https://claude.ai/artifact/8DN3hnsfrR5c9d9N5bCfxY (slug `3a69ddc5-64e7-4202-9eae-f9f61ee02985`).

## Result

- **Four groups:** envoys 18 voices, enemies 58 (106 before point 4101), people at curios 12, no cheers; `count.py` has the clips and the price.
- **Found on the way:** the men of the dragonkin have the library's dragon cry and the women a person's voice (107 enemies): both count as people here. Point 3881 and FT-178 disagreed about the envoys at a quest's start; the later one holds. The two cheers of the plan had no home since point 3928.

- **Enemies speak once a fight** (point 4101): battle cry, or the boss's threat; hurt and big blow are out, the fall is a sound effect. Looked up for it: hits on enemies are done (63 recordings, `v6/sound/struck`); cries and falls were never made for v6, v5's stood in.

- **The table of the 58 enemies** (point 4107): `enemies.txt`, checked by `etable.py` (counts, lengths, no line twice, no pair of keywords twice for a gender). On the page https://claude.ai/artifact/5ZnTVMPTjL6NGJZB5KEHM8 (slug `24f85e74-c094-4fb1-87fa-521d8e275df7`, `epage.py`). Google's limit for new voices was used up for the day (100, by B18), so the four samples are voices of E-0747 that no merc has: orc, goblin, demon queen, noblewoman; their descriptions stand in the table word for word (`Kept`, with the voice's id). 28 of 28 clips good.
- **The curio grunts, done:** `curios.txt`, `record.py curios`, 72 of 72 clips good, in twelve voices of mercs still at Google, so none of the day's new ones was needed. `assign.py`: Opus low gave each of the 1,457 people one of the twelve (15 calls; 20 looked at by chance: right). `ogg.py`: in the assets.

- **The table of 58 with words: rejected (point 4116).** Cries without words instead; `cries.py` made 8 in voices already there, `cpage.py` puts them beside 8 library recordings (orc, troll, demon and warrior packs already on the disk) on the same page.

- **Sound effects chosen (point 4120).** The enemies' cries and falls are E-0758's now (`recipes.py` `CRIES`, `cries.py`): 46 sounds, 74 recordings. `enemies.txt`, `etable.py`, `epage.py` and the enemy part of `record.py` and `ogg.py` stay as the rejected try.

- **The envoys** (point 4123): `envoys.txt` (18 voices, 612 clips), `envoys.py check | fit`.
  - **Which noise for which line:** `envoy_expr.py`, Haiku over the 6,300; then `envoy_expr2.py`, Opus over the kinds that carry a feeling. **Haiku was wrong on most of them:** of 959 lines called Pleased, Angry, Thankful, Asking, Surprised or Thinking Opus changed 701, mostly calm advice. Of 821 Laughing it changed 768, too strict for light jokes, so the laugh stays where it found nothing sad or angry, for Isles, Horde, Bazaar and Jarldom (266). The mercs' lines (E-0754) had Haiku alone; not looked at here.
  - **The fit test** (Opus low, each clip before three true lines by chance): the first round found greetings that demand an answer ("Speak.") before lines that ask nothing; rewritten. Third round: 74 of 1,836 wrong, mostly "You again." before a first meeting.
  - **Recording:** `envoys_record.py` with E-0751's own checks and listener, then `envoys_ogg.py`; started by `go.sh` at 15:02 on 1, 2 and 3 January (`airaider-envoys.timer`, survives a restart of the computer), log `raw/envoys.log`, goes on after a stop.

## Next

The texts and the plan are good (the designer, 31 December, on point 4123: "ok good"); the voices are unheard. When the clips are in: look at `raw/envoys.log` ("ENDED", "still at fault"); check that each voice is the right sex, as E-0751 `pitch.py` does (its `f0`, and `speaker` in `raw/envoys/state.json`); `envoys_ogg.py` must say 0 at fault; **send the designer a few to hear** (promised); commit the assets, take B39 out of the list. Then this experiment is done.
