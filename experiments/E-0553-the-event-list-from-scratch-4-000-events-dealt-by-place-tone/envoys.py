"""Which faction events call the faction's envoy he or she (an envoy may be a man or a woman, point 2602). RUN=1 python3 envoys.py find -> table/envoys/found.jsonl"""
import collections, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
O = 'table/envoys/'; os.makedirs(O, exist_ok=True); G = re.compile(r"\b(he|him|his|himself|she|her|hers|herself|man|woman|lord|lady|sir)\b", re.I)
ROWS = lambda e: any(w in f"{e.get('cat')} {e.get('row')}".lower() for w in ('faction', 'embassy', 'our name'))
def cards():
    R = []
    for f in ('four', 'one'):
        for l in open(f'table/final/{f}.jsonl'):
            e = json.loads(l)
            if ROWS(e): R += [dict(id=f"{e['id']}/{i}", row=e['row'], thing=e.get('thing'), who=c.get('who'), title=c['title'], text=c['text']) for i, c in enumerate(e['cards'], 1)]
    return R
def find():
    A = cards(); C = [c for c in A if G.search(c['title'] + ' ' + c['text'])]; print(len(A), 'faction stories,', len(C), 'with a he or she')
    q = """Little stories from a fantasy game. Each faction sends its ENVOY to our fort: the person who comes in the faction's name to speak, bring, ask, threaten or collect. Whatever the story calls them: envoy, emissary, shieldbearer, knight of the court, court scribe, trade captain, warrior, fence, appraiser, slave trader, messenger, "an orc of the Horde". The game may show a man or a woman as the envoy, so no story may call the envoy he, she, him, her, his, man, woman, lord, lady or sir.
List each story in which such a word means the faction's envoy. NOT when it means somebody else: one of our own people (our captain, a guard, {A}, our own envoy), the faction's ruler, or a merchant, farmer, soldier, traveller, thief or other person who does not come to us in the faction's name.
One JSON line a story found, nothing for the others; "sure" is false when it is unclear whether the person is the envoy:
{"id":"e0105/1","envoy":"the envoy of the Wolfkin Tribes","words":["he","he"],"sure":true}

"""
    n = -(-len(C) // 70); f = lambda k: lines(ask('You are a careful reader. Answer only with JSON lines.', q + '\n'.join(f"{c['id']} [{c['row']}; {c['thing']}] {c['title']}: {c['text']}" for c in C[k::n]), 'low', writes=False)[0])
    with ThreadPoolExecutor(2) as ex: Z = [x for r in ex.map(f, range(n)) for x in r]
    B = {c['id']: c for c in C}; Z = [{**B[x['id']], **x} for x in Z if x.get('id') in B]; open(O + 'found.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in Z))
    print(n, 'parts;', len(Z), 'found;', sum(not x.get('sure') for x in Z), 'unsure'); [print(n, k) for k, n in collections.Counter(x['row'] for x in Z).most_common()]
    for x in Z: print(x['id'], '' if x.get('sure') else '?', x['who'], '|', x['title'] + ':', x['text'], x['words'])
if __name__ == '__main__': find()
