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
def neutral():  # the 80 of the proposal, only the envoy's words changed -> table/envoys/new.jsonl
    import guide; W = json.load(open(O + 'proposal.json'))['envoy']; B = {c['id']: c for c in cards()}; C = [B[i] for i in W]
    q = """Each story below has a faction's ENVOY in it (called envoy, emissary, knight, scribe, trade captain, fence, appraiser, slave trader, warrior, shieldbearer ...). The game may show a man or a woman as the envoy, so the text and the title must fit both. Change ONLY the words that say the envoy is a man or a woman: he/she -> they, him/her -> them, his/her -> their, himself -> themself, and the verb that goes with it ("he was" -> "they were", "he likes" -> "they like"). Everything else stays word for word.
- "They" must be read at once as the envoy. Where it could mean our mercs, the guards or the faction's people, say "the envoy", "the knight" and so on once instead, or leave the word out ("his cloak" -> "a cloak"). Change no more than that needs.
- Other people keep their he and she: our captain, a guard, {A}, the ruler, a companion.
- Keep {slots} exactly. At most 40 words. Plain, natural English.
One JSON line a story, title too (changed or not):
{"id":"e0105/1","title":"...","text":"..."}

"""
    f = lambda k: lines(ask(guide.text(), q + '\n'.join(f"{c['id']} {c['title']}: {c['text']}" for c in C[k::2]), 'medium')[0])
    with ThreadPoolExecutor(2) as ex: Z = {x['id']: x for r in ex.map(f, range(2)) for x in r}
    open(O + 'new.jsonl', 'w').write(''.join(json.dumps(dict(id=c['id'], old=c['text'], old_title=c['title'], title=Z[c['id']]['title'], text=Z[c['id']]['text']), ensure_ascii=False) + '\n' for c in C)); show()
def show():
    for x in map(json.loads, open(O + 'new.jsonl')):
        l = [w for w in G.findall(x['title'] + ' ' + x['text'])]; n = len(x['text'].split()); s = sorted(re.findall(r'{.*?}', x['old'])) != sorted(re.findall(r'{.*?}', x['text']))
        print(x['id'], x['title'] + ('' if x['title'] == x['old_title'] else f"  (was: {x['old_title']})"), '|', x['text'], f'!! {n} words' if n > 41 else '', '!! slots' if s else '', f'-- left: {l}' if l else '')
def put_in():  # finds each story by its old words, so moved ids do no harm; safe to run twice
    N = {(x['old_title'], x['old']): x for x in map(json.loads, open(O + 'new.jsonl'))}; done = {(x['title'], x['text']) for x in N.values()}; n = m = 0
    for f in ('four', 'one'):
        p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p)]
        for e in L:
            for c in e.get('cards') or []:
                k = (c['title'], c['text'])
                if k in N: c['title'], c['text'] = N[k]['title'], N[k]['text']; n += 1
                elif k in done: m += 1
        open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
    print('envoys are they:', n, 'changed,', m, 'already so, of', len(N)); assert n + m >= len(N)
if __name__ == '__main__': dict(find=find, neutral=neutral, show=show, put_in=put_in)[sys.argv[1]]()
