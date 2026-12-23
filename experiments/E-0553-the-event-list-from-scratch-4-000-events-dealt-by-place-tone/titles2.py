"""The new titles of finish.py read like headlines ("Wagon Crushed Practice Weapons"); written again in the voice of the approved ones. python3 titles2.py"""
import glob, json, random, re, subprocess
import finish as X
from llm import ask, lines
C = {**X.C, **X.O}; old = {}
for f in sorted(glob.glob('table/run/f??-cards.jsonl') + glob.glob('table/run/o??.jsonl')):
    t = f[10:13]
    for l in subprocess.run(['git', 'show', 'HEAD:./' + f], capture_output=True, text=True, check=True).stdout.splitlines(): c = json.loads(l); old[(t, c['n'], c['v']) if t[0] == 'f' else (t, c['n'])] = c['title']
B = [k for k, c in C.items() if c.get('mended') == 'titles']; S = set(B); good = [c['title'] for e in map(json.loads, open('table/p100/six-final.jsonl')) for c in e['cards']]
seen = {c['title'].lower() for k, c in C.items() if k not in S} | {t.lower() for t in good} | {c['title'].lower() for f in ('table/p100/favour.jsonl', 'table/p100/small.jsonl', 'table/p100/five-final.jsonl', 'table/tiers/full.jsonl') for c in map(json.loads, open(f))}
def one(L):
    q = ('Each story below needs another title, because a second story in the game has the one it has. Write it in the voice of these, which are just right:\n' + '; '.join(random.Random(L[0][1]).sample(good, 45))
         + '\n\nTwo to five words, the way a person would call the story when telling it to a friend: a natural phrase or a short sentence with its little words (a, the, his, our) in place, never a newspaper headline ("Wagon Crushed Practice Weapons" is wrong, "A Wagon Ran Them Over" is right). It picks one small thing that is only in this story, and leaves the outcome for the text. Plain, not clever, no pun. No digits, no {A}. Not the old title.\n\nOne JSON line each and nothing else: {"id":"f01/8/1","title":"..."}\n\n' + '\n'.join(f"{'/'.join(map(str, k))}. (old: {old[k]}) {C[k]['text']}" for k in L))
    return lines(ask('You write titles for the event cards of a fantasy RPG. Answer only with JSON lines.', q, 'low', writes=False)[0])
if __name__ == '__main__':
    print(len(B), 'titles')
    for again in range(4):
        if not B: break
        M = {m['id']: m['title'].strip() for r in X.side([lambda L=L: one(L) for L in X.cut(B, 80)], 4) for m in r if 'title' in m}; left = []
        for k in B:
            t = M.get('/'.join(map(str, k)), '')
            if not t or t.lower() in seen or not 2 <= len(t.split()) <= 6 or re.search(r'\d|\{', t): left.append(k); continue
            seen.add(t.lower()); C[k]['title'] = t
        print('  still:', len(left), flush=True); B = left
    # by hand: two stories that did not follow their event's new trigger, and a word that could be misread
    for (t, n, v) in (('f06', 63, 4), ('f06', 59, 2)): print(t, n, X.E[t, n]['needs'], '|', X.sexes(X.W[t, n])[v - 1], '|', C[t, n, v]['title'], '|', C[t, n, v]['text'])
    X.save()
