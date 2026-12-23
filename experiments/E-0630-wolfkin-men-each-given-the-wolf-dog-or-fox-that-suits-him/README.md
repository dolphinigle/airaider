---
id: E-0630
title: Wolfkin men, each given the wolf, dog or fox that suits him
date: 2026-12-23
status: done
type: lab
question: Can the wolfkin men move to the approved mix of wolves, dogs and foxes with every animal fitting the man, and cheek fur on one in ten?
verdict: 'Yes: 306 men cast to the approved mix (no Rottweilers, two golden retrievers), cheek fur on 30; the designer: "the wolf ones are good too".'
decisions: [D-1103]
commit:
---

## Question

The mix is approved (D-1103 point 2097: 64 wolves, 27 dogs, 9 foxes of 100). All 306 men were plain wolves, 70 of them brown. Same method as the catkin men (E-0629). Cheek fur: 55 of the 306 (18%) had it; the designer: "as long as its on a relatively small number of merc its actually better for variety", then "yup bring it down to 10%. same for catkin, you can give it that too but 10%."

## Setup

- `men.txt`: all 306 men, one a line. One Opus agent reads them side by side and writes `cast.json` {id: animal, colour, new coat, cheek fur or none, why}. Code only counts.
- `recast.py count|write|check|save`: Opus low writes the new animal into the table line and the splash line of the men who change; the rest of each man stays.
- `animal.py`: the prompt names his own animal ("a furry anthro husky dog") where it said "a furry anthro wolf" of every man.
- Kept exactly, liked by the designer: the greatsword smith, the pit-brawler, the coal-hauling tollmaster.
- Then samples for the designer before the rest is drawn; the table stays in `paused.txt`.

## Result

- **Cast (135 of 306 men change, 25 of them already drawn):** wolves 194 (grey 68, black 38, brown 38, white 26, red 13, gold 11), huskies and malamutes 24, German shepherds 22, Samoyeds 12, Dobermans 12, golden retrievers 8, other big dogs 8, foxes 24, jackals 2. No job has the same animal and colour three times. Cheek fur on exactly 30 (thick, scruffy, white or neat ruffs, "fluffy cheeks" on six).
- **Written:** 135 table rows and splash lines, no old coat left, no name twice, every prompt passes; the prompt names each man's own animal.
- Twelve drawn first for the designer: "rottweiler is terrile, remove", "goldne retriever should also be a lot lower, maybe just 1 or 2" (D-1103 point 2111). Nine men recast (`second.json` holds what they were): now no Rottweiler, two golden retrievers, 200 wolves, 25 foxes, 23 German shepherds.
- The table draws again; 26 finished pictures whose man changed (or whose cheek fur came or went) are drawn anew, the old ones in `/mnt/work/airaider-splash/redo/`.
