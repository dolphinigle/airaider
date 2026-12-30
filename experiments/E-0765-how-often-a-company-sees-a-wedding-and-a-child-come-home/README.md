---
id: E-0765
title: How often a company sees a wedding and a child come home
date: 2026-12-30
status: done
type: sim
question: If romance starts from Friend, not only from Good friend, how often does a game see a wedding of a man and a woman, and a child come home?
verdict: Nearly every game has a wedding (first about week 55 to 60) and a child home (first about week 180); romance from Friend is enough, nothing else moves.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The family events (D-1103 points 3998, 4001) are worth writing only when games really have married couples. The designer let romance start from Friend and left the math to Claude.

## Setup

`couples.py`: a small model of D-1123's rules (chemistry, opinion, who meets whom, lovers, eight weeks above 60, engagement, wedding, break-ups), 120 to 160 seeded games of 350 weeks. *Assumed, not measured:* the company has 3 mercs at first and 24 (or, in the second run, 12) at the end; a squad of three always the same; orientation 88% straight. Left out: looks, Kind and Cruel, kin, the avatar, people who leave, divorce. Children: 4 weeks after the wedding, a tenth of the couple's opinion in percent a week; 9 weeks, 12 weeks, then 60 to 120; one pregnancy at a time, two couples at most.

## Result

| Romance from | Company at the end | Games with a man-and-woman wedding | The first one, middle week | Games with a child home | The first one, middle week | Children home a game |
|---|---|---|---|---|---|---|
| Good friend (40) | 24 | 88% | 65 | 77% | 186 | 1.3 |
| **Friend (20)** | 24 | 100% | 60 | 96% | 180 | 2.2 |
| Good friend (40) | 12 | 91% | 69 | 84% | 194 | 1.2 |
| **Friend (20)** | 12 | 97% | 54 | 96% | 184 | 1.7 |

**With one couple of mercs at a time** (point 4013; `couples.py 1`, the 24-merc company, romance from Friend): the first child home the same (96% of games, about week 180), 1.8 children home a game instead of 2.2.

## Verdict

Romance from Friend is enough. Couples are far more common here than balance.md's "about 0.3 couples in the long run": that is a paper reading for a small company with one good interaction rate, and D-1123's one played seed had no couple by week 80. The model is rough, so the real rate is to be looked at once v6's Relations run.

## Next

Count weddings in the first long automatic playthroughs of v6.
