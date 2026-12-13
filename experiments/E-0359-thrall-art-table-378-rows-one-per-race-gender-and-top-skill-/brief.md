# Brief: the thrall art tables (E-0359)

You write character tables for airaider's thrall art. airaider is a turn-based medieval-fantasy mercenary-company game (RimWorld-like base, Battle Brothers-like squad). The player's company takes **captives** in the field; a captive can be sold, or kept at the base as a **thrall** who works under guard (design/base.md, D-0428). Every captive and thrall shows one fixed image, picked by race, gender and top skill (D-0861). The same image serves both the captive and the thrall. It is designed for the working thrall and reused for the captive (D-0855, kept in D-0861).

This is step 1 of 3: (1) the table (who each thrall is), (2) poses, (3) images. **Do not write poses and do not generate images.**

## Read first, in full

1. `docs/decisions/D-0861-*.md` to `D-0865-*.md`: the designer's rulings on the thrall look, quoted verbatim. They win over everything below.
2. `experiments/E-0354-*/brief.md`: the merc table brief. **Every rule there that is about the person still applies** (the designer: "it should just follow the rules in that table"). That covers race looks and heritage, skin said in words, `look` and `body_note`, body hair on Northern men only, the bulge, adults only, the "hot, not varied" appeal, heights and name words. The rules about the merc outfit do not carry over (dress culture, clothing families, colour distance, military spread, one ragged row, the key's archetype in at most 3 races). A thrall wears rags, and the similarity rules are loosened for thralls (designer, 2026-11-16).
3. `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`: the appeal rules (hot but safe for work, adults only, the bulge, cleavage and thigh windows fine).
4. `docs/design/human-races.md`: the four human races.
5. `experiments/E-0354-*/table/<race>-<gender>.json`: the merc table of each of your races. **Read it for the race's look** (an elf's ears and hair, an orc's skin and tusks, the catkin, wolfkin and dragonkin fur, scales, horns and colours) and its leanings. **Do not copy a merc.** A thrall row is a new character, never the merc on the same slot (D-0862). The designer: "we DONT want the one occupying the same slot as the merc in the table to be the same character … the goal … is to WIDEN list of possible distinct images".
6. `experiments/E-0358-*/thrall-specs.json` (the `new: true` rows) and `notes.json`: the 20+ samples the designer approved ("everything looks good"). They are your models for tone, rags, keepsakes, job pieces and restraint wording.
7. `experiments/E-0358-*/temperaments.json`: the 20 temperaments, their archetypes and face guide.

## What is already dealt (do not change)

`deal.json` (this folder) holds the 378 rows: 9 races × 2 genders × 21 top skills. The 21 skills are the four combat classes and the 17 work skills. Combat collapses to its class: **a Melee, Ranged, Magic or Spirit thrall has no image per fight style** (designer). The deal gives each row:

- `body`, `bulge` (men), `body_hair` (Northern men), `heritage` and `skin` (human races), and `furry`. These come from the merc table's own quotas, scaled to 21 rows. The bulge is on a third of the bara, musclegut and bear men plus one hunk.
- `archetype_family` and its `temperament`. These come from the merc table's own archetype mix, so each race keeps its personality leanings. Every temperament has at least 8 rows; rows marked `moved_from` were moved off the largest temperaments to get there.
- `weight`, `pieces` and `collar`: the restraints. They follow the temperament proportions in D-0863 and D-0864, about 31% rags only, 33% light, 24% middle and 13% heavy.
- `rags_cut`: how much the rags show. It is scaled from the merc table's clothing families: `bare` from skimpy, `open` from revealing, `fitted` from skin-tight and body-hugging, `covered` from the rest.
- `persona_word`: "hardy toiler" on the Masochistic rows.

**You may move a whole bundle between two rows of one table** when it fits a job better. A bundle is either (body, bulge, body_hair) or (archetype_family, temperament, weight, pieces, collar, persona_word, moved_from). An example: give the bear body to the miner and the slender one to the scribe. Never change one field alone. `check.py` compares bundles.

## What you write, per row

Copy the dealt row and add these fields:

- `name`: `"<Heritage or race word> <who they were> thrall"`. Examples: "Roman quarry-hauler thrall", "Orc pit-fighter thrall", "Elf court-harpist thrall", "Island pearl-diver thrall". The human heritage words are the E-0354 ones: Nordic, Slavic, European, Roman, Japanese, Chinese, Korean, Desert, Island, Tribal, Indian-style, Mediterranean. Never "Western" or "Latin". The other races use Elf, Orc, Catkin, Wolfkin, Dragonkin.
- `before`: one line on who they were before they were taken, tied to the top skill. A Melee thrall was a pit fighter, a deserter or a duellist; a cook ran a roadside inn; a lore thrall kept a temple archive. The image shows it only through the job piece, the keepsake and the cut of the rags.
- `personality`: a few words, the temperament as this person lives it.
- `expression`: the splash face, from the temperament's `faces.splash`, made this person's own. Defiant faces are angry: a glare, a mocking sneer as "happy", a snarl (D-0865). Masochistic is glad of the hard work, **never aroused**. Its persona word is "hardy toiler".
- `look`: one line covering hair, skin, eyes and two or three features, as in the merc tables. Human rows open with the heritage ("a Slavic face: ...") and say "skin". The face is adult: mature features, never soft or childlike. A shy or fearful adult still has an adult face; in E-0358 a soft-faced shy catkin read young, so give the shy and fearful rows angular or older faces.
- `body_note`: required on human rows. It carries the skin on the bare body in a few words, and body hair only on a Northern man whose `body_hair` is standard or light. Optional elsewhere.
- `rags`: the clothes, one sentence. Write it D-0861's way:
  - RimWorld or Kenshi prisoner rags in undyed tones (oatmeal, ash, sackcloth, faded grey, dun, bone). The tones vary a little between rows; there is no shared accent colour.
  - The undyed tones are the rags' only (D-1103 point 1519, the designer: "do thralls have muted colors only? like for example for dragonkin, no green, red?"): the skin, fur, scales, hair and eyes keep the race's full, vivid range, as on the mercs (a dragonkin's emerald, crimson or gold scales, never "dull" or "faded" scales).
  - The rags are not locked to the race. They are touched by the person's background and job: a smith's scorched apron strip, a sailor's rolled trouser legs, a scribe's ink-stained sleeves.
  - They are worn, patched and frayed, but **whole: no tears, rips or slashes**. Tears belong to the hurt pose, and E-0358's scholar showed that a torn chest reads wrong in the splash.
  - **Follow `rags_cut`.**
    - `bare`: the most skin. A man wears a loincloth or short ragged trousers with his chest bare; a woman wears a short wrap top and short skirt or shorts, midriff and legs bare.
    - `open`: a sleeveless or open shirt or vest showing the chest, or a low neckline with cleavage.
    - `fitted`: rags wrapped and belted snug to the body.
    - `covered`: a full smock, tunic or dress.
  - The appeal is the merc appeal plus the reversal: the strong, proud or dangerous person brought low, the "subby" appeal the designer asked for. It never comes from fetish gear.
  - A `large` bulge row needs a fitted lower garment, such as rough trousers, breeches or a loincloth, with nothing hanging over the front (no apron, smock, kilt, skirt or long tunic). **Write no bulge words**; the pose writer adds the fixed phrase.
  - Restraints never go in `rags`.
- `restraints`: one sentence that wears exactly the dealt `pieces` and `collar`, or the word `none` when `weight` is none.
  - Materials are iron, rope, hide and sometimes wood. **Write "rawhide" or "rough hide tied with cord", never "leather"** (the designer: "leather is a bit fetishy"). Iron is rough and dark, never shiny.
  - **Every collar hangs "loose and low on his/her collarbones with clear space at his/her throat"**, in those words. The designer: "neck fitting collars seems choking and makes ppl uncofmrotable". Vary its build: a broad flat band, a thin hammered ring, a riveted band, a hinged iron collar, a rawhide cord collar.
  - A collar dealt `front: plain` says **"its front smooth and plain all the way round"**. The image model adds a front ring by default; this wording stopped it in E-0358. A collar dealt `front: ring` has a ring at the front.
  - A collar dealt `chain: hanging` has a short length of chain hanging from it. `chain: broken` has a snapped chain hanging from it.
  - Name no other part of the neck or throat.
  - `light` carries no chain at all.
  - Write hide, never leather. No blood or fresh wounds (moderation blocks them); healed scars are fine. SFW means no genitals showing (D-0907); harness, leash chains and stocks are allowed (D-0913). Props such as a chain to the floor belong to sheet poses, never the splash.
- `keepsake`: one small thing kept from the old life, in its old colour. Name the colour: a faded indigo headband, a red thread bracelet, a brass button on a cord. It is the one coloured thing on an undyed person. No two rows of a table share one.
- `job_piece`: the one light thing they carry for their work as a thrall: a ladle, a pick, a sack of grain, a ledger and quill, a bundle of firewood. It sits in one hand or one arm, and nothing rides on the shoulder unless it is the trade's load (a sack or a stone block on one shoulder is fine, as in E-0358). Combat-class rows carry a harmless stand-in for the old skill:
  - **Melee:** a wooden practice sword, or a training dummy's padded arm.
  - **Ranged:** a quiver of blunt practice arrows, or a bundle of arrow shafts to fletch.
  - **Magic:** a dim spell-lamp, a flask of glowing reagent, or a cracked focus crystal.
  - **Spirit:** a little shrine lamp, bundled herbs, or a carved spirit charm, with no symbol of a real religion.

  No real weapons. Companions and animals do not appear.
- `colors`: three `[name, "#rrggbb"]`, the two rag tones and the keepsake's colour.
- `height_cm`: inside the merc table's range for that race and gender (`height_range` in the deal), leaning the same way.

Keep the `id`, `race`, `gender`, `key`, `skill` and `cls` fields as dealt, along with every dealt field above. The table file is `table/<race>-<gender>.json`: an array of 21 rows, in the deal's order.

## Spread (loosened)

The similarity rules are loosened for thralls. Within one table, names, `before` lines, keepsakes and job pieces are distinct, and the 21 people should read as 21 different people at a glance: different hair, face, build, rags and keepsake colour. Across tables and races there is no colour or archetype cap. Do not copy a merc's look or name (D-0862).

## Check your work

Run `python3 experiments/E-0359-*/check.py <race>-<gender> ...` from the repo root until each of your tables prints ok. Then read your tables against this brief yourself. Check the adult faces, the race read from the words alone, the temperament visible in the face words and nowhere in the clothes, no fetish reading, the reversal appeal, and the rags following the cut. Fix what you find.

## Report

Per table, keep it short:

- which bundles you moved;
- the temperament and weight tallies;
- three rows you think are the strongest;
- anything unresolved.

The tables are the result.
