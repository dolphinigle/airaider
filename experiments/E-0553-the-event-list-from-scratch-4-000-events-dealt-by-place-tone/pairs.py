"""Two 1-star events a personality, one good one bad, planned in ONE call (points 1940-1943).
python3 pairs.py -> table/ideas/pairs.jsonl (the ten agreed with the designer first, then the other 19 personalities)."""
import json, re
from llm import ask, lines
P = open('../../docs/design/prompts.md').read()
GUIDE = P[P.index('### The core tenet'):P.index('### How a prompt is built')]
B = open('BRIEF-TABLE.md').read()
RULES = '\n\n'.join(re.search(r'^\*\*%s.*$' % re.escape(k), B, re.M)[0] for k in ('The personality is clear', 'Rewards and penalties are varied', 'It makes sense, and that is the test'))
T = [('Brave','good','Rats in the Cellar','Giant rats had moved into the ale cellar, and somebody brave was needed to clear them out. {A} volunteered at once, went down alone with a club, and saved most of the ale.','some ale saved'),
('Brave','bad','The Black Stallion','A trader brought a wild stallion that nobody dared to ride. {A}, the daredevil of the company, climbed straight on. It threw him into the fence, and his back will be sore all week.','{A} works less this week'),
('Cruel','good','Nobody Dared Rest','The stone for the new wall was late, so {A} was put in charge of the thralls. They all know how cruel she is, and nobody dared to rest. By sunset there was stone to spare.','extra stone'),
('Cruel','bad','Back and Forth with the Stones','{A}, who enjoys being cruel, made a thrall carry a pile of stones across the yard, and then carry it all back. He kept him at it until dark, just to watch.',"that thrall's Terror up"),
('Honest','good','Asked for the Truth','Two mercs both claimed the same dagger. They let {A} settle it, because everyone knows he never lies. He told them whose it was, and they shook hands.','Morale up for both'),
('Honest','bad','A Little Sour','An innkeeper came to buy our ale and asked if it was any good. {A}, honest to a fault, told him the batch had turned sour. He paid only half the price.','some gold lost'),
('Lazy','good','The Basket on a Rope','{A} was told to carry firewood up to the top floor, and was too lazy to climb the stairs twice. He pulled it all up in a basket on a rope instead, and was done before noon.','{A} gets more work done'),
('Lazy','bad','Asleep in the Hay','{A}, the idler of the company, was sent to the stable for one bale of hay and lay down on it for a moment. They found him at supper, still asleep, with none of his work done.','{A} works less this week'),
('Greedy','good','Not Enough Yet','A trader offered a fair price for our spare hides. {A}, too greedy to settle for fair, argued with him until supper, and he paid a good deal more.','some gold'),
('Greedy','bad','First to the Kitchen','The cook had baked bread for the whole company. {A}, greedy as always, got there first and hid a whole armful under her bed. The cook had to bake again.','some bread lost')]
DONE = [dict(zip(('personality','side','title','text','effect'), t), who='merc') for t in T]
REST = 'Craven, Calm, Wrathful, Humble, Proud, Patient, Reckless, Gregarious, Quiet, Kind, Stubborn, Fickle, Zealous, Cynical, Chaste, Lustful, Deceitful, Temperate, Diligent'.split(', ')
SYS = 'You write small events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work.\n\n' + GUIDE + '\n\n### For these events\n\n' + RULES
Q = ('Write two 1★ events for each of these personalities, one good and one bad for the company: ' + ', '.join(REST) + '.\n\nThese ten are agreed with the designer and are the level to match; every new event is its own moment, never one of these again:\n'
     + '\n'.join(f'- {e["personality"]}, {e["side"]}: {e["title"]}: {e["text"]} (effect: {e["effect"]})' for e in DONE)
     + '\n\nPlan all 38 side by side first, so that no two share a moment, a place or a wording. A 1★ event is low stakes: an ordinary day in or near the fort. {A} is the one with the personality, a merc or, in about a third of them, a thrall of ours (then the text says so). Mix men and women. Nobody dies, joins or leaves.'
     + '\n\nOne JSON line an event and nothing else:\n{"personality":"...","side":"good or bad","who":"merc or thrall","title":"two to five words, what happened","text":"25 to 40 words, two or three sentences, the last one says what came of it","effect":"what it changes in the game, a few words, small"}')
if __name__ == '__main__':
    E = lines(ask(SYS, Q, 'medium')[0])
    open('table/ideas/pairs.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in DONE + E))
    n = {(e['personality'], e['side']) for e in E}; print(len(E), 'missing', [(p, s) for p in REST for s in ('good', 'bad') if (p, s) not in n], 'thralls', sum(e['who'] == 'thrall' for e in E), 'feelings only', sum(bool(re.search('Morale|Terror|friend|rival', e['effect'])) for e in E), 'long', [e['title'] for e in E if len(e['text'].split()) > 40])
    for e in E: print(f'{e["personality"]} | {e["side"]} | {e["who"]} | {e["title"]} | {e["text"]} | {e["effect"]}')
