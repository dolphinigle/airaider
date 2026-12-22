"""The factions' first-time favour events (D-1103 point 1657; the designer, 2026-12-22: "i forgot, you did not DEMO the favor events? like the event
that appear first time you receive a recruit, or a blueprint?"): two of each of the ten moments over all nine factions. python3 favour.py -> table/p100/favour-raw.jsonl"""
import json, os, re
from llm import ask, lines
import guide
X = {}
for b in re.split(r"\n  \{ id: '", open('../../v5/src/engine/data/factions.ts').read())[1:]:
    g = lambda k: re.search(k + r""": (['"])((?:\\.|(?!\1).)*)\1""", b)[2].replace("\\'", "'")
    X[b.split("'")[0]] = {k: g(k) for k in ('name', 'race', 'home', 'leader', 'envoy', 'story', 't5')}
assert len(X) == 9, X.keys()
W = {'quests': 'favour 10, the first friendly step: they bring us work for the first time. In the game: their first quest is on our board this week (never say what the job is)',
 'recruit20': 'favour 20: they send us a recruit for the first time, one of their own people', 'gift40': 'favour 40: they send us a gift for the first time (the game rolls what it is: a sealed chest, a crate, a covered cart; never say what is inside)',
 'race': 'they give us a blueprint for the first time: how to find and hire more of their people, from now on. It is a real thing on paper (a list, a map, a letter with a seal ...)',
 'recruit80': 'favour 80, real trust: a better recruit of their people', 'gift160': 'favour 160, real trust: a finer gift, still sealed', 'recruit320': 'favour 320, close allies: a rare, strong recruit of their people',
 'gift640': 'favour 640, close allies: a treasure of a gift, still sealed', 'recruit1000': 'favour 1000, the highest honour there is: one of their very best comes to serve with us',
 't5': 'favour 1000, the highest honour there is: they give us the secret plans of the greatest upgrade there is for our {t5}, plans no outsider ever had'}
DEAL = [('quests', 'tribes'), ('quests', 'bazaar'), ('recruit20', 'jarldom'), ('recruit20', 'isles'), ('recruit20', 'throne'), ('gift40', 'kingdom'), ('gift40', 'horde'), ('race', 'woods'), ('race', 'empire'), ('race', 'horde'),
 ('recruit80', 'bazaar'), ('recruit80', 'woods'), ('gift160', 'empire'), ('gift160', 'tribes'), ('recruit320', 'kingdom'), ('recruit320', 'horde'), ('gift640', 'isles'), ('gift640', 'throne'), ('recruit1000', 'empire'), ('recruit1000', 'tribes'), ('t5', 'jarldom'), ('t5', 'throne')]
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text. The player makes no choice: the event simply happens.\n\n' + guide.text()
T = [json.loads(l) for l in open('table/ideas/families.jsonl')] + [json.loads(l) for l in open('table/p100/pilot.jsonl')]
Q = ('Nine factions deal with the company, and the more one likes us, the more it does for us. The first time it does each thing is an event of its own, and nearly every player sees these. A player should know which faction it is from what happens: its people, its manners, its home, how its envoy arrives.\n\nThe factions:\n'
 + '\n'.join(f'- the {f["name"]} ({f["race"]}; home: {f["home"]}; leader: the {f["leader"]}; envoy: {f["envoy"].lower()}). {f["story"]}' for f in X.values())
 + f'\n\nWrite these {len(DEAL)} events:\n' + '\n'.join(f'{i}. the {X[f]["name"]}, {W[w].replace("{t5}", X[f]["t5"])}.' for i, (w, f) in enumerate(DEAL, 1))
 + '\n\nEach is a small story, not a delivery: why they do it now, and how such people would do it. The reason is that they like us, plain in the words and told differently each time, and it grows: at 10 and 20 they are only starting to, at 80 and 160 they trust us, at 320 and 640 we are as good as family, at 1000 it is the greatest honour they have. Never say the word favour or a number. The one who comes to join has a reason of their own to want it, and is a man or a woman of that people; no name and no trade.\n\nPlan all of them side by side first, so that no two share a moment, a way of arriving or a wording. Moods as wide as the peoples: funny, sly, proud, solemn, warm, rowdy, cool. No {A}: the story is the whole company\'s, "we". Everyone is an adult. No quoted speech.\n\nTold already, never again:\n'
 + '\n'.join(f'- {e["title"]}: {e["text"]}' for e in T if re.search('|'.join(f['name'] for f in X.values()), e['text']))
 + '\n\nOne JSON line an event and nothing else:\n{"n":1,"title":"two to five words, what happened","text":"25 to 40 words, two or three short sentences, the faction named once, the last one says what we got","who":"man, woman or none (the recruit)","mood":"one word"}')
if __name__ == '__main__':
    assert not os.path.exists('table/p100/favour-raw.jsonl'); t, n = ask(SYS, Q, 'medium'); E = lines(t); print(len(E), n)
    for e in E: e['what'], e['faction'] = DEAL[e['n'] - 1]; print(f'{e["what"]} {e["faction"]} | {e["title"]} | {e["text"]} ({len(e["text"].split())}) | {e["who"]} | {e["mood"]}')
    open('table/p100/favour-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
