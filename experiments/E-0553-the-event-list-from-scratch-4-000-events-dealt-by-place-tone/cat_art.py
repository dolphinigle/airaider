"""One mixed picture for each of the 40 pilot category events (D-1103 point 4003). -> table/art/catpilot/, raw/k/prompts/ID.txt, raw/k/pics/ID.png
RUN=1 python3 cat_art.py plan | prompts ; ./cat_art.py is drawn by cat_draw.sh. Ids kp01-4 .. kp40-3 (event n of k00, variant 3 or 4) until the events get their own."""
import json, os, re, sys
import art_lean as A, mixed as X, category as C
O = A.D + 'catpilot/'; P = 'raw/k/prompts/'; [os.makedirs(d, exist_ok=True) for d in (O, P, 'raw/k/pics')]; J, dump, LINE = X.J, X.dump, X.LINE; HAND = J(O + 'hand.json') if os.path.exists(O + 'hand.json') else {}
v = lambda n: 3 + n % 2; NEW = {}
NOTE = '''
Each story comes with "about": who the faction, enemy or people in it are. Whoever the story names is seen as they are described there. A story about a whole land, a faction or an enemy may show them and not us; our own mercs are a mixed company of all peoples.
Here "who is in it" is loose where a story names nobody of ours: "men and women" means that both are in the picture, with a man (ids ending in 3) or a woman (ids ending in 4) as the first of "people". The story's own "he" and "she" are kept. Where the story says only "the orc", "the elf", "the dragonkin" or "the southerner", you choose man or woman by that same rule.
Weather and wonders the story names (the Blood Moon: a huge blood-red moon at night; the Dread Fog: a thick, dark fog) belong in "hour".
'''
def rows():
    from four import sexes
    S = J(f'{C.D}k00-deal.json'); W = {p['n']: p for p in C.rd(f'{C.D}k00-plan.jsonl')}; K = {(c['n'], c['v']): c for c in C.rd(f'{C.D}k00-cards.jsonl')}; out = []
    for s in S:
        n = s['n']; c = K[n, v(n)]; land = (C.LANDS.get(s['thing']) or ['that land'])[0]
        out.append(dict(id=f'kp{n:02d}-{v(n)}', why='. '.join(filter(None, [s['cat'], s['thing'], W[n]['needs']])), about=s['seed'].replace('{land}', land)[:700], v=v(n), who=sexes(s)[v(n) - 1], title=c['title'].replace('{land}', land), text=c['text'].replace('{land}', land)))
    return out
def plan():
    import buildings; R = rows(); dump(O + 'in.json', R); f = O + 'plan.jsonl'; got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}
    fault = lambda e: 'missing' if e['id'] not in got else (lambda b: b if b and 'nobody' not in str(b) else None)(X.bad(got[e['id']], e))
    for turn in range(3):
        need = [e for e in R if fault(e)]
        if not need: break
        t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', NOTE + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | about: {e['about']} | who is in it: {e['who']} | {buildings.show(e['title'])}: {buildings.show(e['text'])}" for e in need), 'medium', 1500, writes=False)
        for r in A.lines(t):
            if r.get('id') in {e['id'] for e in need}: got[r['id']] = r
        print('turn', turn, len(got), 'planned; faulty', [(e['id'], fault(e)) for e in R if fault(e)], flush=True); dump(f, LINE(got[e['id']] for e in R if e['id'] in got))
    S = {e['id']: e for e in R}; q, _ = A.ask(X.S, X.ONE + '\n'.join(X.say(got[i], S[i]) for i in got), 'low', writes=False); Z = [x for x in A.lines(q) if x.get('id') in S]; dump(O + 'read.json', Z)
    for x in Z: print(x['id'], x.get('serious'), x['fault'], '->', x.get('set'))
def prompts():
    from epithets2_art import FLAG
    S = {e['id']: e for e in rows()}; R = {r['id']: r for r in A.load(O + 'plan.jsonl')}; m = 0
    for x in J(O + 'read.json'):
        i = x['id']; s = {k: w for k, w in (x.get('set') or {}).items() if k in X.KEYS}
        if i not in HAND and s and all(X.good(k, w) for k, w in s.items()) and not X.lead({**R[i], **s}, S[i]): R[i].update(s); m += 1
        elif i not in HAND: print('BY HAND', x)
    for i, r in R.items():
        r.update(HAND.get(i, {}))
        if r['behind'] == 'nobody': r['others'] = []
    dump(O + 'set.jsonl', LINE(R.values())); dump(O + 'set-in.json', list(S.values())); A.prompts('catpilot/set', '', set(R), P + '{id}.txt')
    for i, r in R.items():
        t = open(P + i + '.txt').read(); s = S[i]
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + X.STIFF + '\n\nThe people: ', 1)
        if i == 'kp19-4': assert ' Nobody else is in the picture.' in t; t = t.replace(' Nobody else is in the picture.', ' Everybody else in the picture is a skeleton.')
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1) if FLAG not in t else t; assert not re.search(r'\{\w', t) and 'her own figure' not in t, (i, t); open(P + i + '.txt', 'w').write(t)
    dump(O + 'gate.json', [dict(id=i, concept=f"{S[i]['title']}: {S[i]['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']} {r['others']}; {r['mood']}; {r['hour']}; {r['view']}") for i, r in R.items()])
    dump(O + 'art-table.json', dict(table='gate.json', reader=f'A fresh Opus reader, 2026-12-30: {m} mended.', approved=dict(point=4003, words='i want images for them')), 0); print(len(R), 'prompts, mended', m)
# ---- all 578, both mixed pictures (D-1103 point 4020); final ids; SET=cat men_draw.py ----
Q = A.D + 'cat/'; T18 = [f'k{k:02d}' for k in range(18)]; FIRST = 6538
MORE = NOTE.replace("Here \"who is in it\" is loose", "Ids that differ only in the last number are two pictures of one event: another place, other peoples, another hour and view.\nCreatures that are none of the nine peoples (skeletons, ghosts, demons, insects, beasts, machines) are never listed in \"people\" or \"others\": say them in \"place\" (\"an old battlefield, ranks of armed skeletons on the hill\"). Fairies are tiny grown women and men with wings.\nNo church and no cross. Never writing that must be read.\nHere \"who is in it\" is loose")
def ids():
    out, k = {}, FIRST
    for n in T18:
        for s in J(f'{C.D}{n}-deal.json'): out[n, s['n']] = f'e{k}'; k += 1
    return out
def pilot(n, c): return n == 'k00' and c['v'] == v(c['n'])
def allrows():
    from four import sexes; N = ids(); out = {}
    for n in T18:
        W = {p['n']: p for p in C.rd(f'{C.D}{n}-plan.jsonl')}; S = {s['n']: s for s in J(f'{C.D}{n}-deal.json')}
        for c in C.rd(f'{C.D}{n}-cards.jsonl'):
            s = S[c['n']]; L = C.LANDS.get(s['thing']) or ['that land']; land = L[c['v'] % len(L)]
            if c['v'] in (3, 4): out[f"{N[n, c['n']]}-{c['v']}"] = dict(id=f"{N[n, c['n']]}-{c['v']}", table=n, n=c['n'], pilot=pilot(n, c), why='. '.join(filter(None, [s['cat'], s['thing'], W[c['n']]['needs']])), about=s['seed'].replace('{land}', land)[:600], v=c['v'], who=sexes(s)[c['v'] - 1], title=c['title'].replace('{land}', land), text=c['text'].replace('{land}', land))
    return out
def artplan():
    import buildings, time; from concurrent.futures import ThreadPoolExecutor; os.makedirs(Q, exist_ok=True); R = allrows()
    def no(got, e): b = 'missing' if e['id'] not in got else X.bad(got[e['id']], e); return b if b and 'nobody' not in str(b) and 'one sex' not in str(b) else None
    import subprocess; done = lambda n: n == 'k00' or re.search(rf'^{n} \d+ to mend', open('raw/k/last.log').read(), re.M) or subprocess.run(['systemctl', '--user', '-q', 'is-active', 'airaider-cat-last']).returncode
    def one(n):
        while not done(n): time.sleep(5)
        E = [r for r in allrows().values() if r['table'] == n and not r['pilot']]; f = f'{Q}{n}.jsonl'; got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}; t0 = time.time()
        for turn in range(3):
            need = [e for e in E if no(got, e)]
            if not need: break
            said = set(); ab = lambda e: '' if e['n'] in said else said.add(e['n']) or f"about: {e['about']} | "
            t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', MORE + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | {ab(e)}who is in it: {e['who']} | {buildings.show(e['title'])}: {buildings.show(e['text'])}" for e in need), 'medium', 1800, writes=False)
            for r in A.lines(t):
                if r.get('id') in {e['id'] for e in need}: got[r['id']] = r
        X.dump(f, X.LINE(got[e['id']] for e in E if e['id'] in got)); print(time.strftime('%H:%M'), n, len(E), 'planned; faulty', [(e['id'], no(got, e)) for e in E if no(got, e)], round(time.time() - t0), 's', flush=True)
        if os.path.exists(f'{Q}{n}-read.json'): return
        S = {e['id']: e for e in E}; q, _ = A.ask(X.S, X.ONE + '\n'.join(X.say(got[i], S[i]) for i in got), 'low', writes=False); Z = [x for x in A.lines(q) if x.get('id') in S]; X.dump(f'{Q}{n}-read.json', Z); print('  ', n, len(Z), 'faults read', flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, T18))
def artprompts(point):
    from epithets2_art import FLAG; P = 'raw/cat/prompts/'; os.makedirs(P, exist_ok=True); S = allrows(); H = J(Q + 'hand.json') if os.path.exists(Q + 'hand.json') else {}; ok, left, m = {}, [], 0
    for n in T18:
        if not os.path.exists(f'{Q}{n}-read.json'): continue
        R = {r['id']: r for r in A.load(f'{Q}{n}.jsonl')}
        for x in J(f'{Q}{n}-read.json'):
            i = x['id']; s = {k: w for k, w in (x.get('set') or {}).items() if k in X.KEYS}
            if i in H: continue
            if s and all(X.good(k, w) for k, w in s.items()) and not X.lead({**R[i], **s}, S[i]): R[i].update(s); m += 1
            else: left.append(x)
        ok.update(R)
    bad = {i: b for i, r in ok.items() if (b := X.bad({**r, **H.get(i, {})}, S[i])) and 'nobody' not in str(b) and 'one sex' not in str(b)}; ok = {i: r for i, r in ok.items() if i not in bad}
    for i, r in ok.items():
        r.update(H.get(i, {}))
        if r['behind'] == 'nobody': r['others'] = []
    X.dump(Q + 'set.jsonl', X.LINE(ok.values())); X.dump(Q + 'set-in.json', [S[i] for i in ok]); A.prompts('cat/set', '', set(ok), P + '{id}.part')
    for i, r in ok.items():
        t = open(P + i + '.part').read(); s = S[i]; t = re.sub(r'\{((?:[Tt]heir|[Oo]ur|[Tt]he|[Ii]ts|[Aa]n?) [a-z \']+)\}', r'\1', t).replace(' Nobody else is in the picture.', ' No other people are in the picture.')
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + X.STIFF + '\n\nThe people: ', 1)
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert not re.search(r'\{\w', t) and 'her own figure' not in t, (i, t); open(P + i + '.txt', 'w').write(t); os.remove(P + i + '.part')
    X.dump(Q + 'gate.json', [dict(id=i, concept=f"{S[i]['title']}: {S[i]['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']} {r['others']}; {r['mood']}; {r['hour']}; {r['view']}") for i, r in ok.items()])
    X.dump(Q + 'art-table.json', dict(table='gate.json', reader=f'A fresh Opus reader for every table, 2026-12-31: {m} mended.', approved=dict(point=int(point), words='draw all of them')), 0); print(len(ok), 'prompts,', m, 'mended; faulty', bad); [print('BY HAND', x, S[x['id']]['text']) for x in left]
def file():  # the 40 of the pilot into the final set
    os.environ['SET'] = 'cat'; import shutil, men_draw as M; os.makedirs(M.PNG, exist_ok=True)
    for i, r in allrows().items():
        if r['pilot'] and i not in M.load(M.F): p = f"kp{r['n']:02d}-{r['v']}"; shutil.copy2(f'raw/k/pics/{p}.png', f'{M.PNG}/{i}.png'); shutil.copy2(f'raw/k/prompts/{p}.txt', f'raw/cat/prompts/{i}.txt'); M.finish(i); print(p, '->', i)
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
