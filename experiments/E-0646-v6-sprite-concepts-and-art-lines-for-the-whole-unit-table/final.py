"""Checks of the whole art table and the lines to mend. python3 -B final.py [fix]"""
import glob, json, re, sys, table as T
X = {x['id']: x for f in sorted(glob.glob(f'{T.HERE}/art/*/*.json')) + [T.HERE + '/pilot/art.json', T.HERE + '/pilot/art-new.json'] for x in json.load(open(f))}
try: [X[i].update(d) for i, d in json.load(open(T.HERE + '/mend.json')).items()]
except FileNotFoundError: pass
W = re.compile(r'\b(wom[ae]n|female|lady|noblewoman|girl|matron|widow|maid|queen|nun|priestess|washerwoman|mistress|dowager|seamstress|mother|wife)\b', re.I); M = re.compile(r'\b(m[ae]n|male|lord|nobleman|boy|king|monk|washerman|master|father|husband|lad)\b', re.I)
SIM = re.compile(r',?\s*(gently |proudly |tenderly )?like (a|an|her|his|the|some) ([a-z]+ ){0,2}?(boy|girl|baby|babies|child|children|kid|toddler|infant|schoolboy|schoolgirl|newborn)( child| baby)?( in (a|its|her|his) (cradle|cot))?\b(?! ?(goat|bird|animal))', re.I)
SOMEONE = re.compile(r'\b(thrall|captive|prisoner|(?<=a )patient|(?<=the )patient|customer|guest|recruit|pilgrim|soldier|trainee|merchant|gladiator|bather|villager|traveller)\b(?!\'s)', re.I)
stem = lambda w: re.sub(r'(ies|es|s)$', '', w.lower())
def both(x):
    """the person at the work is named in "a" and in "b" (the designer, 2026-12-24: the silhouette is shown in both sprites)"""
    ws = {stem(w) for w in re.findall(r'\w+', x['other']) if w.lower() not in ('a', 'the', 'old', 'young', 'two', 'of', 'in', 'grown', 'male', 'female')}; return all(ws & {stem(w) for w in re.findall(r'\w+', x[k])} for k in 'ab')
H = {'sex': [], 'simile': [], 'young': [], 'nobody': [], 'both': []}
for i, x in X.items():
    g = '-woman/' in i; o = x['other']
    if o and (M if g else W).search(o): H['sex'].append((i, 'other', o))
    if not o and SOMEONE.search(x['a'] + ' ' + x['b']): H['nobody'].append((i, 'a', x['a'] + ' | ' + x['b']))
    if o and not both(x): H['both'].append((i, 'other', x['a'] + ' | ' + x['b'] + ' | ' + o))
    for f in T.F:
        if SIM.search(str(x[f])): H['simile'].append((i, f, x[f]))
        elif T.YOUNG.search(str(x[f])): H['young'].append((i, f, x[f]))
SYS = """You mend single lines of drawing instructions for game sprites of grown adults. Each line of input is one character: its lines and what is wrong. Change as little as possible, keep the idea, the length and the plain wording. Rules: nobody in any picture is a child, a baby or compared to one (a young animal is simply small); the person at the work ("other", a dark silhouette) is a grown adult of the same gender as the character, 1 to 3 words without an article, and "a" and "b" speak of them in that gender; if "a" or "b" has another person, "other" names them, the same person is there in both pictures, named by the same plain word; if it really has nobody, "other" is "". Each line stays under 20 words."""
def mend(n):
    """the lines that break a rule, 12 people a call -> mend.json {id: {field: new}}"""
    B = {}
    for k, v in H.items():
        for i, f, _ in v: B.setdefault(i, {}).setdefault({'sex': 'the silhouette has the wrong gender', 'simile': 'compared to a child or baby', 'young': 'names a child or baby (leave it if it is only a colour or kid leather)', 'nobody': 'other is empty but a person may be there', 'both': 'the person of "other" must be seen in BOTH pictures, a and b, called by the same word in both and in other; where one picture lacks them, put them into it, doing something with the whole body'}[k], []).append(f)
    I = sorted(B); C = [I[i:i + 12] for i in range(0, len(I), 12)]; print(len(I), 'people', len(C), 'calls')
    def one(ids):
        fs = lambda i: sorted({f for v in B[i].values() for f in v} | ({'a', 'b', 'other'} if any(f in ('a', 'b', 'other') for v in B[i].values() for f in v) else set()))
        rows = [json.dumps({'id': i, 'gender': 'woman' if '-woman/' in i else 'man', 'wrong': B[i], **{f: X[i][f] for f in fs(i)}}, ensure_ascii=False) for i in ids]
        def go():
            r = T.P.lastjson(T.P.ask(SYS, '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", and the same lines, mended}.', effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
            out = {x['id']: {f: str(x[f]).strip() for f in fs(x['id'])} for x in r}
            for i, d in out.items(): b = T.check({**X[i], **d}, T.F) + ([] if not {**X[i], **d}['other'] or both({**X[i], **d}) else ['both']); assert not b, (i, b)
            return out
        try: return T.P.tries(go, ids[0])
        except SystemExit as e: print('GAVE UP', e); return {}
    from concurrent.futures import ThreadPoolExecutor as TP
    D = {}
    with TP(n) as e: [D.update(r) for r in e.map(one, C) if r]
    old = json.load(open(T.HERE + '/mend.json')) if __import__('os').path.exists(T.HERE + '/mend.json') else {}
    for i, d in D.items(): old.setdefault(i, {}).update(d)
    json.dump(old, open(T.HERE + '/mend.json', 'w'), ensure_ascii=False, indent=0); return D
if __name__ == '__main__' and sys.argv[1:] == ['fix']:
    for i, d in mend(8).items(): print(i, {f: (X[i][f], v) for f, v in d.items() if X[i][f] != v})
elif __name__ == '__main__':
    print(len(X)); [print('##', k, len(v), *v[:12], sep='\n  ') for k, v in H.items()]
