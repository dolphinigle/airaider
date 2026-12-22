"""A mixed pilot across the whole spectrum, planned in ONE call (the designer, 2026-12-22: "pilot 2-3 events from clashing pairs, and a bunch
of random events. like 10-20 events, spread over the spectrum, so i can get a feel if your direction is ok or not").
python3 mixed.py -> table/ideas/mixed-raw.jsonl (26 written; the ones shown are picked and edited by hand into mixed.jsonl)."""
import json, os
from llm import ask, lines
import guide
SEEDS = ['a brave merc and a craven merc', 'an honest merc and a deceitful merc', 'a kind merc and a cruel merc', 'a patient merc and a reckless merc', 'a temperate merc and a greedy merc',
 'two mercs who are best friends', 'two mercs who are rivals', 'two mercs in love', 'a father and son, or a mother and daughter, both mercs',
 'a merc who used to be a thief, a sailor, a noble or a cook (choose one)', 'another merc with a past: a soldier, a priest, a farmer or a scholar (choose one)',
 'a merc of one of the peoples: an orc, an elf, a dragonkin, a wolfkin or a catfolk (choose one)', 'a very handsome, very strong, clumsy or sharp-eyed merc (choose one)',
 'a proud merc and a defiant thrall', 'a thrall and the work they are made to do', 'a new captive in the cells',
 'a season at the fort: deep winter, first spring day, high summer or harvest (choose one)', 'the kitchen, the smithy, the baths or the tavern on an ordinary day (choose one)',
 'a moment with no story, only something lovely or homely to look at',
 'the squad out on its quest', 'the squad out on its quest, somewhere old, dark or haunted', 'the company is known far and wide, and somebody important comes to the gate',
 'two factions at war, and our fort between them', 'a monster', 'magic', 'a once-in-a-lifetime day for the company']
EFFECTS = '''- a specific good gained or lost, by name (bread, beer, wool, iron, hides, potions, gems, armaments, a feast ...)
- gold gained or lost
- one unit, or a group, works more or less this week
- a building's output up or down this week
- a unit gains XP
- a need (food, drink, clothing, comfort ...) met for free for a week, or used up faster
- this week's quest pays more or less; or its foes are stronger and it pays more
- a recruit, a captive or an unidentified relic comes to us
- favour up or down with a faction
- an extra quest that brings one reward (2 or 3 stars only)
- Morale up or down (mercs), Terror up or down (thralls), two units become friends, rivals or lovers'''
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text.\n\n' + guide.text()
Q = ('Write one event for each of these ' + str(len(SEEDS)) + ' seeds. A seed only says where to look; the idea is yours, and it should be the plain, natural thing such people would really do there.\n' + '\n'.join(f'{i}. {s}' for i, s in enumerate(SEEDS, 1))
 + '\n\nThe goal is the feel of a classic fantasy RPG: a player should want to see each of these moments.\n\nFind the idea first, then read off how big it is. The stars are how much is at stake: 1★ an ordinary day, low stakes; 2★ something out of the ordinary; 3★ a real adventure or a real loss; 4★ and 5★ rare, huge, the kind of day the company talks about for years. Across the table about nine are 1★, six 2★, five 3★, three 4★ and three 5★, and about six in ten are good for the company. Let the moods range as widely as the seeds do: cosy, funny, romantic, cool, fierce, tense, eerie, beautiful, epic, grim.'
 + '\n\nPlan the whole table side by side first, so that no two events share a moment, a place, an effect told the same way or a wording. The agreed events in the guide are the level to match and are never told again. Where a clashing pair is the seed, both personalities are clear and the event happens because they are opposites. {A} and {B} are units of ours; everyone else is named by what they are (the guards, a trader). Mix men and women. Everyone is an adult. No merc dies or leaves. The effect is as big as the story, and it follows plainly from it.\n\nWhat an effect can be:\n' + EFFECTS
 + '\n\nOne JSON line an event and nothing else:\n{"n":seed number,"star":1-5,"side":"good or bad","needs":"what the company must have for this to come up, a few words, like: a Brave merc and a Craven merc","title":"two to five words, what happened","text":"25 to 40 words, two or three sentences, the last one says what came of it","effect":"one or two from the list, a few words","mood":"one word"}')
if __name__ == '__main__':
    assert not os.path.exists('table/ideas/mixed-raw.jsonl'); t, n = ask(SYS, Q, 'medium'); E = lines(t)
    open('table/ideas/mixed-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); print(len(E), n)
    for e in E: print(f'{e["n"]} | {e["star"]}★ {e["side"]} | {e["needs"]} | {e["title"]} | {e["text"]} ({len(e["text"].split())}) | {e["effect"]} | {e["mood"]}')
