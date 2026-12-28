"""The small news "The first 5★ captive sold through a captive request", once a game, four variants. RUN=1 EVD=table/run/ python3 first_sale.py write -> table/first_sale/raw.jsonl; put_in() is called by finalize.py"""
import json, os, sys
import memories as M
O = 'table/first_sale/'; ROW = 'The first 5★ captive sold through a captive request'
FACT = """A buyer had asked us for a captive with one very rare gift. {A}, our captive, has it: one of the best alive at it. We trained {A} to obey, and today the buyer came, paid a fortune and took {A} away. It is the first time that we ever sold somebody this gifted, and everybody in the fort talks about it. The game does not say what the gift is: never name it, nor a tool, trade or craft that belongs to one (say famous, gifted, one of the best alive). {A} is a captive, never a thrall or a merc. The company is proud, or amazed at the money, or the buyer, the guards or {A} do something that only makes sense with a captive worth this much. It may be funny or wry; a captive is sold, so nobody pretends that it is kind, and nothing is cruel for show. "The first time" is said in words."""
def write():
    from llm import ask, lines; import guide
    near = '\n'.join(f"{c['title']}: {c['text']}" for e in M.rd('table/final/one.jsonl') if e['row'] in ('A captive is handed over to a buyer', 'A rare captive is taken (4★ or 5★)', 'The first win at each difficulty', 'The first lost quest') for c in e['cards'])
    S = M.SHAPE.replace('No quoted speech, no', 'No')
    q = f'These stand already; tell none of them again:\n{near}\n\nThe event: {FACT}\n{{A}} is a man in variants 1 and 3, a woman in 2 and 4; the other people (buyer, guard, captain, mercs) follow the variant.\nWrite five stories for each variant, twenty in all, every one with its own idea.\nOne JSON line a story, nothing else:\n{{"id":"1a","v":1,"title":"...","text":"...","pose":"idle|talk|angry|surprised|celebrate|sad|walk|work|rest|leisure|attack"}}'
    L = lines(ask(guide.text() + '\n\n---\n' + S, q, 'medium')[0]); os.makedirs(O, exist_ok=True)
    r = 'A stranger reads each little story once. The fact they all tell:\n' + FACT + '\n\nReport a story when something is unclear, contradicts the fact, is not what people would do, has a joke that needs explaining, names the gift, or tells the same plot as one that stands already. Then name the best one of each variant: the one that makes most sense and is most fun to read.\n{"id":"1a","fault":"..","serious":1-5}\n{"best":["1b","2a","3c","4d"]}\n\nSTANDING:\n' + near + '\n\nNEW:\n' + '\n'.join(f"{x['id']} (variant {x['v']}) {x['title']}: {x['text']}" for x in L)
    R = lines(ask('You read little stories for a fantasy game. Answer only with JSON lines.', r, 'medium', writes=False)[0])
    for f, X in (('raw', L), ('read', R)): open(f'{O}{f}.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in X))
    for x in L: print(x['id'], len(x['text'].split()), x['title'] + ':', x['text'], x['pose'], '!!' if any(y.get('id') == x['id'] for y in R) else '')
    [print(y) for y in R]
C = [('men', 'He Asked the Price', 'For the first time, we have sold one of the most gifted men alive. Our captive {A} asked the buyer how much he had paid for him. It was a fortune, but {A} said that it should have been more.', 'talk'),
     ('women', 'Everybody Has a Plan', 'We sold our captive {A} for a fortune today, the first time we have sold one of the most gifted women alive. One merc wants new beds for it, and another wants better beer. The captain has locked the gold away.', 'idle'),
     ('men and women', "The Famous Man's Spoon", 'A buyer paid a fortune for our captive {A}, the first time we have sold one of the most gifted men alive. Now a guard is trying to sell the spoon he ate with. The cook wants her spoon back.', 'idle'),
     ('men and women', 'What Would I Cost?', 'We sold our captive {A} for a fortune, the first time we have sold one of the most gifted women alive. One merc asked the captain what he would cost. She looked him over and said that his boots were quite good.', 'idle')]
def put_in():
    p = 'table/final/one.jsonl'; L = M.rd(p); assert max(e['id'] for e in L if 't' not in e['id']) == 'n0886', 'ids have moved'
    L.append(dict(id='n0887', kind='small', cat='Side quests done', row=ROW, thing='', star=5, does=[], cards=[dict(v=k, who=w, title=t, text=x, sprites={'A': s}) for k, (w, t, x, s) in enumerate(C, 1)]))
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print('first 5★ captive sold: one line of minor news')
if __name__ == '__main__': write()
