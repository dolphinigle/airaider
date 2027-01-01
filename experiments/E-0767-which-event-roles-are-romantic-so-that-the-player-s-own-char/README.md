---
id: E-0767
title: Which event roles are romantic, so that the player's own character is never cast in them
date: 2026-12-30
status: done
type: lab
question: Which events show {A} or {B} in a romance, so that the avatar and their chosen partner are never cast there?
verdict: "249 events (230 of the first 7,635, 19 of the newer): most are about a couple by their own condition, 107 of the first only in their text. The list is roles.json."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The player's own character must never be in a romance the player did not choose (D-1103 point 4001; the designer: "how to prevent player getting married / lovers without their consent"). The weekly rolls are easy to stop. Which events do it only by their story?

## Setup

`romance.py`, on the final list of E-0553 (four.jsonl, one.jsonl). Couples by their condition or effect are in at once; of the rest, a wide net of words found 1,289, which Opus read (low, 60 a call, $4.27, one minute).

## Result

230 of 7,635 events: 211 random, 10 small news, 9 about an epithet. 107 of them had no mark of romance in their data, such as e0368 ("Handsome {A} got engaged to one of our mercs"). Of 16 marked and 16 unmarked ones with strong words read by chance, the unmarked were all right; the marked ones were right as far as one of the four stories shows it (the reader saw all four).

An epithet's event cannot take somebody else, so `stories` names the romantic ones of the five for mercs: the avatar gets another of the four. **e5719 (lustful) has none left: it needs two more stories, for a man and for a woman.**

## Second run, 1 January 2027

`romance.py e6741` over the events that came after that id, without the family's (they are couples by their rules): 19 more rows, 249 in all; $0.38. The old answers stay as they were. e5719 has its two stories for the avatar. `v6/tools/content/week_news.py` reads `roles.json` into the rows of v6.

## Next

Run it again when new events are in the list: `romance.py <last id read>`; `--count` only says how many it would read.
