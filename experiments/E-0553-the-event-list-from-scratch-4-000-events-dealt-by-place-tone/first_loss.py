"""The small news "The first lost quest" (D-1103 points 3432, 3433), once a game, four variants. put_in() is called by finalize.py"""
import json
C = [('men', 'The Cook Had Baked a Cake', 'The squad has lost a quest for the first time. The cook had already baked a cake to celebrate. He put it on the table anyway, and said that everybody still had to eat.', 'sad'),
     ('women', 'Feet by the Fire', 'The squad has lost a quest for the first time, and walked home in the rain. Nobody felt like talking. Then the oldest merc put her feet by the fire, and told the others about the first quest she ever lost.', 'rest'),
     ('men and women', 'The Fight in the Sand', 'The squad has lost a quest for the first time. In the morning, its leader drew the whole fight in the sand to find the mistake. One of his mercs put her finger on it. He had charged too early.', 'talk'),
     ('men and women', 'Straight to the Yard', 'The squad has lost a quest for the first time. One merc was so angry about it that she went straight to the yard to train. A friend from the squad picked up his sword and joined her.', 'attack')]
def put_in():
    p = 'table/final/one.jsonl'; L = [json.loads(l) for l in open(p)]; assert not any(e['id'] == 'n0864' for e in L)
    L.append(dict(id='n0864', kind='small', cat='Quests and raids', row='The first lost quest', thing='', star=2, does=[], cards=[dict(v=k, who=w, title=t, text=x, sprites={'all': s}) for k, (w, t, x, s) in enumerate(C, 1)]))
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print('first lost quest: one line of minor news')
