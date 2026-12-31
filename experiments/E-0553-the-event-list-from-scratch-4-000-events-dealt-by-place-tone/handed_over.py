"""The news "{A} HANDED OVER" (n0062, minor, 20 stories: it comes at every sale), less personal (the designer, 2026-12-31: "the "a buyer took our captive" etc stories should be less personal"). RUN=1 python3 handed_over.py -> table/cruel/handed-over.json"""
import json
import guide
from llm import ask, lines
Q = '''Write 20 very short news stories for one small news item in the company's own newspaper: a captive we caught has been sold, and the buyer who had asked for such a captive has come and taken them away. It comes every time we sell somebody, so the 20 must all be different, light and quick to read.

They must be LESS PERSONAL than the old ones, which told of the captive's last bread, tears, family, blanket and fear, and made the player feel bad. Now the story is about the business of the day, seen from our side: the buyer and his odd ways, his wagon, his mule, his list, his hat, the paper that had to be signed, the coins that were counted twice, the weather, our guards, our clerk, our captain, the gate, the empty cell, the neighbours. {A} is only named as the captive who was handed over, and does and feels nothing in it. Nobody suffers, begs, cries, is dragged, tied or put in chains in the text. No guess at what will become of {A}. Dry, plain, sometimes a little funny, never mocking {A}.

- 20 to 38 words each. Each says plainly that a buyer came for our captive {A}, or that {A} was handed over to the buyer, in its own words. English for people whose second language it is.
- Odd numbers: {A} is a woman; even numbers: {A} is a man. Half of the buyers are women.
- The amount of gold is never told. A short title that is about the incident.

One JSON line each, nothing else: {"v":1,"title":"...","text":"..."}'''
t, _ = ask('You write the events of a fantasy game about a company of mercenaries. They are read once on a small card, by players for whom English may be a second language.\n\n' + guide.text(), Q, 'medium')
R = [x for x in lines(t) if x.get('text')]; json.dump(R, open('table/cruel/handed-over.json', 'w'), ensure_ascii=False, indent=1)
for x in R: print(x['v'], x['title'], ':', x['text'], '' if '{A}' in x['text'] and len(x['text'].split()) < 42 else 'CHECK')
