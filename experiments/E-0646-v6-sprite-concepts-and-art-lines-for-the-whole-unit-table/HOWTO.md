# How to make the rest of the v6 sprite sheets

For whoever draws the remaining characters of the unit table, or adds new ones (D-1103 points 2199, 2206, 2211, 2218). Nothing here needs designing again: the poses, the wording and the layout are approved. Run everything from this folder. Pictures stay in `/mnt/work/airaider-splash/pages/<SET>/`, never in git.

**Bulk drawing needs the designer's word each time.** So far they asked for one sheet a combination: 1,189 (SET=pose10).

## A. Draw characters that are already in the table (all 5,482 have their lines)

1. **Pick.** `SET=pose11 python3 -B bulk.py pick 2` takes the second person of each of the 1,188 groups, `pick 3` the third, and so on; groups have 4, 5 or more people (a round skips groups that are too small, and people already drawn). Each round gets its own SET. The order inside a group is fixed by its seed, so rounds never overlap. For people asked for by name: `SET=pose10 python3 -B bulk.py add wolfkin-man/two-handed-heavy-5`.
2. **Read three finished prompts** in `<SET>/prompts/` before drawing.
3. **Draw.** `(SET=pose11 setsid nohup python3 -B bulk.py draw 6 > /mnt/work/airaider-splash/pages/pose11/draw.log 2>&1 &)`. Six at once on the Codex subscription is about 275 sheets an hour. It skips what is there, so a stopped run goes on with the same command. A file `STOP` in the set's folder ends it. `LIMIT` in the log means the Codex limit: tell the designer at once. `bulk.py state` counts.
4. **Check the first dozen, then all.** `python3 page/count.py <SET>/out [names]` counts the figures: 5, 5 (a silhouette may add), 4. "BAD" is usually a loose prop or an animal: of the first 1,125 it flagged 15 and all were right. Ask Haiku about the flagged ones (`/mnt/work/airaider-splash/pages/pose4/hk.py question.txt picture..`, a few at a time); draw only the truly wrong ones again (delete the picture, run `draw`). Never look at the pictures yourself, and never with Opus or Sonnet.
5. **Refused by the image filter** (about 1 in 100, `<SET>/logs/`): once more with the same prompt, then list them for the designer; on their word, a new splash from its own unchanged prompt (`E-0626 run.py one TABLE/ID`, copy it into `airaider-splash-v6`, delete the cut input in `<SET>/raw/inputs/`) and the sheet again: it is mostly chance (2026-12-24). Never reword around the filter.
6. **Page.** `SET=pose11 python3 -B page/gallery.py` builds `pub/`; send all its files (64 MB a call) to "Finished sprites" (address in the README), or a new page for a new set.

## B. Add a new character (a new row in the unit table, E-0564)

It needs its row, its splash line and its drawn splash first ([unit-art.md](../../docs/design/unit-art.md) sections 1 to 6). Then the two passes; both use Opus at low effort:

1. `RUN=1 python3 -B table.py new race-gender/id ..` runs both for up to nine people a call and writes `concept/new/` and `art/new/`.
   - Concepts (brief: `concept.md`): eleven ideas of 3 to 8 words, idle, sad, leisure, rest, talk, angry, surprised, celebrate, work, walk, blow.
   - Lines (brief: `art.md`): one sentence of 8 to 16 words a picture. Both briefs now carry the work rules below, so `work.py` is not needed.
   - **The sounds come in the same answer** (points 3920, 3934): `table.py` puts E-0758 `pose-sounds.md` behind `art.md`, and code turns every name into a listed one. `merge` writes them beside `art`, as `sounds`. A line changed by hand afterwards: `alone()` in E-0758 `pose_sounds.py` asks for the sounds again; take only those of the changed picture.
   - Worked example with ten new people, from the concept to the sounds, outside the live tables: E-0758 `new10.py`.
2. `python3 -B table.py merge`, then `python3 -B final.py` (should list nothing real) and read a few at random (`sample.py`).

3. On the paid API: `SET=pose10 python3 -B check/ready.py race-gender/id ..`, `SHEETS=/mnt/work/airaider-splash/pages/pose10 LANES=6 python3 -B check/api.py race-gender--id ..`, then `check/newsheets.py look` and `points` (height and points into `fx/points.json`).

4. **The effects**, once the sheet is drawn: `bash add.sh race-gender--id ..` in E-0738 ([unit-art.md](../../docs/design/unit-art.md) section 8, "The effects of a sprite"). `check/newsheets.py points` above is the old way.

## C. The rules a line must keep

- **Lean.** What they do, with what, the mood. A part of the body only when the idea is about it; no clothes, no looks, no camera. The painter has the splash.
- **The whole body acts.** The black shape alone tells the pose, and nobody repeats another's idea. Take pool ideas as a spark only.
- **Work A and B are one movement**, same spot, stance, tool and thing (hammer up, hammer down). Never two steps of a job.
- **A second person only where the job is done to or with one:** punisher, doctor, intimidation, negotiation, roguery, gladiator, a leader who commands. A dark silhouette, a grown adult of the same gender, in both pictures.
- **Fighters work at their skill's building:** Magic Mage Tower, Spirit Shrine, Melee Pillory Hall, Ranged Watchtower. Thralls (Claude's reading, never confirmed): Mage Tower, Shrine, Colosseum, Tournament Grounds.
- **Surprised** works for a blow and for a shock, clothes torn in two or three big pieces, daring but safe for work. An empty `torn` in `mend.json` keeps the clothes whole (only catkin-man/artistry-5, by the designer).
- **Rest** is what they would really do on the road or in their room, never at their workplace. **Talk** has no second person.
- **The weapon stays in the same hand** from wind-up to attack; blows vary.
- **Props are whole and narrower than the person.**
- **Walk:** only what they carry and which arm swings; the settled sentence is in `table.py walk()`. No shade on the far leg, no raised knee.
- **Everybody is a grown adult.** Nobody is a child or compared to one.

The fixed part of the prompt is `table.py text()`: the fourteen numbered pictures, the layout picture as input 1, the splash as input 2, fur or scales under a beast man's torn clothes, flat magenta behind. Change it only when the designer asks.

## D. Corrections

A designer's wish about one person: put the changed lines into `mend.json` (`{"race-gender/id": {"surprised": "..."}}`; work lines in the `work/` file that holds them, which is applied last), `table.py merge`, delete the picture, `bulk.py add ID`.
