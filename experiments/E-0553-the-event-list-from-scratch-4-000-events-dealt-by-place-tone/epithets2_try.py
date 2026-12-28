"""Does the rule change mend the epithet stories? The same events under the old rules' text and the changed ones, read blind (epithets2_why.py found the gags) -> table/epithets2/try.json"""
import json, random, collections
from concurrent.futures import ThreadPoolExecutor
import epithets as E, epithets2 as X, guide
from llm import ask, lines
i = X.RULES.index('- EVERY EVENT OF A DEED IS CELEBRATORY'); j = X.RULES.index('- Only the twenty years')
CORE = '''- THE DEED CAUSES THE STORY. Because of just this deed, somebody now does something that people really do, for a plain reason: asks for help with a job, pays a debt, keeps a promise, tells it to strangers, gives up a seat, wants to be taught, trusts {A} with something, sleeps well at last. What the deed was, and who {A} is, must matter to every sentence: with another deed the story would fall apart. If it needs an animal, a thing or a person that the deed did not bring, leave that story.
- THE FEELING of a deed's event is glad and proud, for a merc and for a thrall: the fort is happy about what {A} did, and it ends well. It need not be funny. No prank, no trick on anybody, no misunderstanding, no silly remark as the last sentence, nobody acting the fool. If a smile comes, it comes from who these people are.
- The last sentence says what came of it, as in the agreed events of the guide.
'''
NEW = X.RULES[:i] + CORE + X.RULES[j:]
a = NEW.index('It is their triumph:'); b = NEW.index('They stay a thrall, so nobody frees'); NEW = NEW[:a] + 'It is their triumph. ' + NEW[b:]
K = ['Bad Dog|thrall', 'Forgot the Bag|thrall', 'the Spelling Mistake|merc', 'the Brains|thrall', 'Athletics|merc', 'stubborn|merc']; K = [k for k in K if k in X.KEYS]
def write(R, n):
    q = 'The events to write:\n' + '\n'.join(f'"{k}": {X.event(k)}' for k in K) + '\n\nFor each event write one story for each cast ("cast": 1, 2, 3, 4), the four apart from each other.\nOne JSON line a story, nothing else:\n{"key":"' + K[0] + '","cast":1,"title":"...","text":"..."}'
    return [dict(r, group=n) for r in lines(ask(guide.text() + '\n\n---\n' + R, q, 'medium')[0])]
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex: A = [f.result() for f in [ex.submit(write, X.RULES, 'old rules, no lists of what is told'), ex.submit(write, NEW, 'changed rules'), ex.submit(write, X.RULES, 'old rules, no lists of what is told'), ex.submit(write, NEW, 'changed rules')]]
    import epithets2_across  # noqa: the texts in the list now
    L = [r for a in A for r in a] + [dict(r, group='in the list now') for f in X.O and __import__('glob').glob(X.O + '*-pick.jsonl') for r in X.picks(f.split('/')[-1][:-11]) if r['key'] in K] if False else [r for a in A for r in a]
    for e in map(json.loads, open('table/final/four.jsonl')):
        if e['row'] == 'The first time somebody earns an epithet' and any(e['thing'].lower() == k.split('|')[0].lower() and f"a {k.split('|')[1]}," in e['needs'] for k in K): L += [dict(title=c['title'], text=c['text'], key=e['thing'], group='in the list now') for c in e['cards']]
    random.seed(3); random.shuffle(L)
    src = open('epithets2_why.py').read(); g = {}; q = src[src.index("SYS = "):src.index("def part")]; exec(q, g)
    N = ['Old Thunder', 'the Lucky One', 'Quick Hands', 'Two Spoons']; I = [f"{n}. {r['title']}: {r['text'].replace('{nickname}', N[n % 4])}" for n, r in enumerate(L)]
    with ThreadPoolExecutor(5) as ex: Z = [z for r in ex.map(lambda s: lines(ask(g['SYS'], g['Q'] + '\n'.join(I[s:s + 30]), 'low', writes=False)[0]), range(0, len(I), 30)) for z in r]
    for z in Z: L[z['n']].update({k: z[k] for k in ('sense', 'gag', 'loose', 'like', 'why')})
    json.dump(L, open('table/epithets2/try.json', 'w'), ensure_ascii=False, indent=0); G = collections.defaultdict(list); [G[r['group']].append(r) for r in L if 'sense' in r]
    for n, R in G.items(): m = lambda k: round(sum(r[k] for r in R) / len(R), 2); print(f"{n:38} n {len(R)} sense {m('sense')} like {m('like')} gag {m('gag')} loose {m('loose')}")
    for r in sorted(G['changed rules'], key=lambda r: K.index(r['key']) if r['key'] in K else 9): print(r['sense'], 'GAG' if r['gag'] else '', r['key'], r['cast'], '|', r['title'] + ':', r['text'], '|', r['why'])
