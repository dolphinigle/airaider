---
id: E-0639
title: Pose research for the sprite feelings: every Fire Emblem Heroes hero, chibi stickers, the old census
date: 2026-12-23
status: running
type: research
question: How do games that sell characters pose sadness, anger, being hit, joy, the wind-up and the attack, and which of those poses can our sprites use?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer on E-0638's four feelings: "the poses are kinda boring. i think you want to do the research again, live a hero, fire emblem heroes, etc for inspiration about what poses we can use for all the expressions". E-0611 read every unit of Live A Hero, NIKKE and FGO, but only standard and showpiece art: no damage, no feelings. If the games show no more than our writer already finds alone, the research is not the cure.

## Setup

1. `list.py`: the wikis' own file lists, so that nothing is left out. **Fire Emblem Heroes**: every hero's attack, special and damage art. **Chibi stickers**, small figures made to act a feeling: Genshin Impact (Paimon's Paintings, 909 files), Honkai: Star Rail (Pom-Pom Gallery, 506), Zenless Zone Zero (274). Granblue Fantasy's wiki sits behind a bot check and is left out.
2. The old census (E-0611 `raw/read-*.jsonl`) for Live A Hero, NIKKE and FGO: its pose words, no new pictures.
3. Haiku reads every picture; the pictures stay on `/mnt/work/airaider-splash/posestudy`, never in the repo.
4. The readings become a pool of pose ideas for each feeling; the pose writer is dealt a few for each person, as inspiration.

## Result

**The feelings (done).**

- **Fire Emblem Heroes, 1,464 of 1,468 damage pictures** (Haiku gave no usable answer for four): the hero fights on in torn clothes 30%, knocked back 28%, guarding 13%, clutching the wound 10%, leaning on the weapon 7%, standing 6%, hiding torn clothes 2%, fallen or kneeling 3%. Face: a glare 31%, one eye shut 22%, wide eyes 22%, calm 16%. The torn clothes say "hurt"; the body stays good to look at. Checked on six heroes with all three pictures side by side: clothes whole in the attack and special art, torn in the damage art. A first reading with the general question called most of them attacks and was thrown away.
- **Chat stickers, 1,482** (Genshin, Star Rail, Zenless Zone Zero): most are cut at the waist, so they give faces, arms and props more than legs. Feelings are acted with the whole small body: a face hidden in an arm, lying flat, a stomp, a kick in the air.
- **E-0611's three games** show standing pride only; E-0213's pose chart already had 36 victory poses, never used in E-0638.
- **Why ours were boring** was in our own brief, not in the painter: "sad stands", "the weapon stays in the hands", and one recipe for surprised gave twelve times nearly the same picture.
- `pool.py` turned the readings into 60 ideas for each feeling (`pool/*.json`): standing, bent, low, on the ground, in the air. All answers are Haiku's; nobody checked them by eye.

**The other ten poses (done; the designer: "for the research, can you research for ALL poses together").**

- **Wind-up and attack:** 2,862 Fire Emblem Heroes attack and special pictures, every hero but a few that Haiku did not answer. Of the attack art 41% is in the air or floating, 29% a lunge, 20% upright; the wind-up is 17% of attack and 8% of special art. `pool_blows.py`: 150 blows in five weapon families, each a wind-up and its attack.
- **Work:** games rarely draw it. 472 pictures from the Mendel house book (Nuremberg, from 1425) and Amman's Book of Trades (1568), 407 of them usable (Wikimedia Commons asked for a slow pace; stopped at 472 of about 640). `pool_work.py`: 14 movements for each of the table's 17 trades, start and finish.
- **Idle, walk, rest, leisure, talk:** the pose words of E-0611's 3,562 pictures, the stickers and E-0213's chart. `pool_calm.py`: 60 ideas each.

## Verdict

The feelings: the new poses are approved (point 2158). Open: the wind-up and the attack.
