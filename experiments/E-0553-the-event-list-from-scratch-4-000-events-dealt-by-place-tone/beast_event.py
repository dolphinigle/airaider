"""One event thought of anew (D-1103 point 3411: a cruel merc and a thrall was a bad match): four candidates a cast. RUN=1 python3 beast_event.py -> table/beast/event-tries.jsonl"""
import json, beast, guide, lands as L
from beast_in import rd, NEW
from llm import ask, lines
E = [e for e in rd(NEW) if e['id'] != 'e5450']; near = [e for e in map(json.loads, open('table/final/four.jsonl')) if ' dim merc' in e['needs']]
q = beast.LORE + '\n\nThe events there are, for this background and for the dim merc:\n' + '\n'.join(f"[{e['needs']}] [{e['effect']}] " + ' / '.join(f"{c['title']}: {c['text']}" for c in e['cards']) for e in E + near) + '''

Write one new event. Trigger: {A} is a dim merc; {B} is a thrall who was a beast handler. 2 stars, a bad one, light and funny. Effect: {A} works less this week. General line: "The thrall knows everything about animals, the merc believes every word, and little work gets done."
The heart of it: {B} says something about animals, for a small advantage or just for fun, and simple {A} takes it as true and spends the week, or the day, on it. What {B} says is a thing a simple person could really believe, and the reader sees at once that it is nonsense. Nobody is hurt or mean, no animal is hurt, nothing about pee or dung. {A} losing the time is what makes the work go down.
Four casts: 1 {A} and {B} men; 2 both women; 3 {A} a man, {B} a woman; 4 {A} a woman, {B} a man. Four different stories for each cast, all sixteen on different animals and different nonsense. 22 to 38 words, two or three short plain sentences; it is read alone, says that {A} is not very bright and that {B} is a thrall who once handled beasts, in plain words that vary, and ends plainly on what came of it: little work done.
One JSON line each: {"v":1,"title":"two to five words","text":"..."}'''
r, k = ask(guide.text(), q, 'medium'); R = lines(r); open('table/beast/event-tries.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in R)); print(k)
for x, n in zip(R, L.nearest([x['title'] + ' ' + x['text'] for x in R], 1)): print(x['v'], x['title'], '|', x['text'], '\n        ~', n[0][1][:170])
