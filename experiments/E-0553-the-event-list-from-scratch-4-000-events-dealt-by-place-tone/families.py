"""One sample of every event family the mixed pilot had missed, planned in ONE call (the designer, 2026-12-22: "please add sample for: Raiders at the
gate, event because we are using a certain good, first ever faction quest, war between two factions, and other types of events you might have missed").
python3 families.py -> table/ideas/families-raw.jsonl. Each family: (what brings it, what it does in the game: a fact the story must fit)."""
import json, os
from llm import ask, lines
import guide
F = [
 ('raid: bandits are coming to raid our fort', 'a raid on our board: we fight them, or they take our gold. Show them at their work out in the country (a farm, a road, a village), not at our gate; the text ends with them coming our way'),
 ('raid: hungry beasts of one kind are coming to raid our fort', 'the same raid, another kind of raider, another kind of attack, also out in the country and coming our way'),
 ('debt: we have fallen badly out of favour with a faction, and it sends collectors', 'a fight on our board, or they take our gold'),
 ('escape: a captive of ours breaks out', 'a quest on our board to catch them again'),
 ('first faction quest: the Orc Horde trusts us enough to bring us work for the first time', 'their first job is on our board this week (never say what the job is)'),
 ('first faction quest: the Elven Woods trust us enough to bring us work for the first time', 'the same, told in another way: the two should feel nothing alike, each true to its people'),
 ('faction friendship: the Dragon Throne likes us so well that one of its own people comes to join us', 'a recruit comes to us'),
 ('war: the Western Kingdom and the Northern Jarldom go to war', 'both sides bring us work, and helping one angers the other'),
 ('trade war, cold war or alliance (choose one) between two other factions', 'both sides bring us work'),
 ("worried for home: a merc of ours whose people's land is at war", "that merc's Morale"),
 ('a good we use: the Tavern pours the mercs mulled wine', 'your choice, small'),
 ('a good we use: the Bathhouse gives the mercs perfume, or the Common Room gives them games (choose one)', 'your choice, small'),
 ('a good we use: the thralls get beer, rugs to sleep on, or cudgels to keep them in line (choose one)', 'your choice, small'),
 ('a good a building uses: the Mine uses bombs for blasting', "the Mine's output, up or down"),
 ('a building opens for the first time: our Inn', 'recruits come to us'),
 ('the calendar: winter comes', 'no food grows until spring'),
 ("a people and the fort's climate: a catfolk merc in a cold land, or a northerner in a desert (choose one)", 'your choice, small'),
 ('fame: our name begins to spread, and somebody we never met has heard of us', 'they bring one small gift that suits them'),
 ('a wedding: two mercs of ours get married', 'Morale up'),
 ('a letter from home comes for a merc', "that merc's Morale, up or down"),
 ('a year with the company: a merc has been with us a whole year', 'small and good'),
 ("the Broker's Hall: a stubborn captive in training to be a thrall", 'the training goes faster or slower this week'),
 ('a defiant, fearful or scheming thrall (choose one) on an ordinary day', 'your choice, small'),
 ('a job: our best smith at the Smithy', 'good, made out of the work'),
 ('the stores: we have run out of a good we need, or have far too much of one (choose one)', 'follows from it'),
 ('an old story comes back: somebody we once helped, or once beat, returns', 'your choice'),
]
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text.\n\n' + guide.text()
Q = (f'Write one event for each of these {len(F)} families of event. Each line says what brings the event, and then what it does in the game: a fact the story must fit. The idea is yours, and it should be the plain, natural thing such people would really do there.\n'
 + '\n'.join(f'{i}. {a}. In the game: {b}.' for i, (a, b) in enumerate(F, 1))
 + '\n\nThe goal is the feel of a classic fantasy RPG: a player should want to see each of these moments. What brought the event is plain in the words: a war event says who is at war, a mulled wine event has the wine as the reason for what happens. A faction shows itself in its people and their manners, and is named once.\n\nFind the idea first, then read off how big it is: 1★ an ordinary day, low stakes; 2★ out of the ordinary; 3★ a real adventure or a real loss; 4★ and 5★ rare and huge. Let the moods range as widely as the families do.'
 + '\n\nPlan the whole table side by side first, so that no two events share a moment, a place or a wording. The agreed events in the guide are the level to match and are never told again. {A} and {B} are units of ours, used only where the story is about one or two of them; everyone else is named by what they are (the guards, a trader). Mix men and women. Everyone in every event is an adult. No merc dies or leaves. The effect is as big as the story, and it follows plainly from it.'
 + '\n\nOne JSON line an event and nothing else:\n{"n":family number,"star":1-5,"side":"good or bad","needs":"what brings it, a few words","title":"two to five words, what happened","text":"25 to 40 words, two or three sentences, the last one says what came of it","effect":"a few words","mood":"one word"}')
if __name__ == '__main__':
    assert not os.path.exists('table/ideas/families-raw.jsonl'); t, n = ask(SYS, Q, 'medium'); E = lines(t)
    open('table/ideas/families-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); print(len(E), n)
    for e in E: print(f'{e["n"]} | {e["star"]}★ {e["side"]} | {e["title"]} | {e["text"]} ({len(e["text"].split())}) | {e["effect"]} | {e["mood"]}')
