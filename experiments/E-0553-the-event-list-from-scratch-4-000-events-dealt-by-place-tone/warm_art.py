"""Both mixed pictures (variants 3 and 4) of the heartwarming events, table by table (D-1103 points 3853, 3862). -> table/art/heart/, raw/heart/prompts/ID.txt
RUN=1 python3 warm_art.py follow    plans every edited table (Opus medium, 47 pictures a table), a fresh reader checks it, its prompts are written; until all are done
python3 warm_art.py prompts | count
Drawn by: SET=heart GATE=table/art/heart python3 men_draw.py LANES"""
import collections, glob, json, os, random, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, mixed as X, warm_final as W
O = A.D + 'heart/'; P = 'raw/heart/prompts/'; os.makedirs(O + 'read', exist_ok=True); os.makedirs(P, exist_ok=True); J, dump, LINE = X.J, X.dump, X.LINE; X.O = O; X.P = P
NOTE = '''
All of these stories are heartwarming, so "tone" is "heartwarming" for every one of them. Choose the moment in which the player feels it: the people who are good to each other near each other, their faces easy to see. A place that says who they are, never always a hall or a bunk room.
Ids that differ only in the last number are two pictures of one event: another place, other peoples, another hour and view.
"who is in it" is strict. The one in the lead is the first of "people"; the story's "he" and "she" settle who is what. Where the story has only one person of its own by name, the other one the story turns on is the second of "people". Thralls may wear the clothes of their former life.
'''
def events():
    subprocess.run([sys.executable, 'warm_final.py', 'join'], stdout=subprocess.DEVNULL, check=True); return {e['id']: e for e in map(json.loads, open('table/warm/new.jsonl'))}
def plan(n, E, R=None):  # h00: the pilot's nine, whose other mixed picture is drawn already
    import warm_pilot as Q; f = f'{O}{n}.jsonl'; ID = W.ids(); R = R or [A.row(E[i], v - 1) for (t, k), i in ID.items() if t == n for v in (3, 4)] or [A.row(E[f'e{5777 + k}'], 6 - v) for k, v in Q.PIC.items()]; dump(f'{O}{n}-in.json', R); q = 'raw/heart/old/' + n; same = {(e['id'], e['text']) for e in J(q + '-in.json')} if os.path.exists(q + '.jsonl') else set(); keep = {e['id'] for e in R if (e['id'], e['text']) in same}; got = {r['id']: r for r in (A.load(q + '.jsonl') if keep else []) if r['id'] in keep}; no = lambda e: 'missing' if e['id'] not in got else X.bad(got[e['id']], e) if not re.search('nobody', str(X.bad(got[e['id']], e))) else None
    for turn in range(3):
        need = [e for e in R if no(e)]
        if not need: break
        t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', NOTE + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {X.cast(e)} | {e['title']}: {e['text']}" for e in need), 'medium', 3000, writes=False); ids = {e['id'] for e in need}
        for r in A.lines(t):
            if r.get('id') in ids: r['tone'] = 'heartwarming'; got[r['id']] = r
    print(time.strftime('%H:%M'), n, len(got), 'of', len(R), 'planned; faulty', [(e['id'], no(e)) for e in R if no(e)], flush=True); S = {e['id']: e for e in R}; L = [(got[e['id']], e) for e in R if e['id'] in got and not no(e)]; dump(f'{O}{n}-ok.json', [r['id'] for r, _ in L])
    q, _ = A.ask(X.S, X.ONE + '\n'.join(X.say(*x) for x in L), 'low', writes=False); Z = [x for x in A.lines(q) if x.get('id') in S]; dump(f'{O}read/{n}.json', Z); dump(f, LINE(r for r, _ in L)); print('  ', n, len(Z), 'faults read', flush=True)
def rows():
    HAND = J(O + 'hand.json') if os.path.exists(O + 'hand.json') else {}; ok, left, m = [], [], 0
    for f in sorted(glob.glob(O + 'h??.jsonl')):
        n = f[len(O):-6]; S = {e['id']: e for e in J(f'{O}{n}-in.json')}; R = {r['id']: r for r in A.load(f)}; hurt = set()
        for x in J(f'{O}read/{n}.json'):
            i = x['id']; s = {k: v for k, v in (x.get('set') or {}).items() if k in X.KEYS}
            if i not in R or i in HAND: continue
            if s and all(X.good(k, v) for k, v in s.items()) and not X.lead({**R[i], **s}, S[i]): R[i].update(s); m += 1
            else: left.append({**x, 'text': S[i]['text']}); hurt.add(i)
        for i, r in R.items():
            r.update(HAND.get(i, {}))
            if r['behind'] == 'nobody': r['others'] = []
            if i not in hurt: ok.append((r, S[i]))
    return ok, left, m
def free(r, s):  # the name of a merc who was a thrall once
    m = re.search(r'\{([AB])\} is a merc who (?:is|was) a (?:freed )?thrall|\{([AB])\} is a freed thrall', s['why']); return m and (r['names'] or {}).get(m[1] or m[2], '').split(' ')[0]
def prompts():
    from epithets2_art import FLAG
    ok, left, m = rows(); D = J(A.D + 'drawn.json'); new = {r['id'] for r, _ in ok if r['id'] not in D}; dump(O + 'heart.jsonl', LINE(r for r, _ in ok)); dump(O + 'heart-in.json', [s for _, s in ok]); dump(O + 'left.json', left); A.prompts('heart/heart', '', new, P + '{id}.part')
    for r, s in ok:
        if r['id'] not in new: continue
        f = P + r['id']; t = open(f + '.part').read(); t = re.sub(r'\{((?:[Tt]heir|[Oo]ur|[Tt]he|[Ii]ts|[Aa]n?) [a-z ]+)\}', r'\1', t)
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|shoulders?|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?|tree trunk|masts?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + X.STIFF + '\n\nThe people: ', 1)
        if w := free(r, s): t = t.replace(' Appealing people who are close', f' {w} was freed long ago and is one of the mercs now: bare neck, bare wrists, dressed as a merc. Appealing people who are close', 1)
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert not re.search(r'\{\w', t) and 'her own figure' not in t, (r['id'], t); open(f + '.txt.new', 'w').write(t); os.replace(f + '.txt.new', f + '.txt'); os.remove(f + '.part')
    dump(O + 'gate.json', [dict(id=r['id'], concept=f"{s['title']}: {s['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']}; {r['mood']}; {r['hour']}; {r['view']}") for r, s in ok])
    dump(O + 'art-table.json', dict(table='gate.json', reader=f'A fresh Opus reader for every table, 2026-12-30: {m} faults mended, {len(left)} rows held back.', approved=dict(point=3862, words='yup good')), 0); print(time.strftime('%H:%M'), len(ok), 'ready,', len(new), 'to draw, mended', m, 'held back', len(left), flush=True)
def follow():
    while True:
        on = subprocess.run(['systemctl', '--user', '-q', 'is-active', 'airaider-warm-twins']).returncode == 0
        N = [n for n in ['h00'] + sorted({t for t, _ in W.ids()}) if (n == 'h00' or os.path.exists(f'table/warm/clear/{n}.jsonl')) and not os.path.exists(f'{O}{n}.jsonl')]
        if N:
            E = events()
            with ThreadPoolExecutor(3) as ex: list(ex.map(lambda n: plan(n, E), N[:3]))
            prompts()
        elif not on: break
        else: time.sleep(20)
def more():  # h90: the rows no table has a sound plan for
    E = events(); ok, left, _ = rows(); have = {r['id'] for r, _ in ok}; os.path.exists(O + 'h90.jsonl') and os.remove(O + 'h90.jsonl')
    R = [A.row(e, v - 1) for e in E.values() for v in (3, 4) if f"{e['id']}-{v}" not in have and f"{e['id']}-{v}" not in J(A.D + 'drawn.json')]
    for x in left:  # its first plan leaves its own table
        for f in glob.glob(O + 'h??.jsonl'): K = [r for r in A.load(f)]; any(r['id'] == x['id'] for r in K) and dump(f, LINE(r for r in K if r['id'] != x['id']))
    print(len(R), [e['id'] for e in R]); R and plan('h90', E, R); prompts()
def file():  # the pilot's nine finished pictures into the final set
    import shutil; os.environ['SET'] = 'heart'; import men_draw as M; os.makedirs(M.PNG, exist_ok=True)
    for f in sorted(glob.glob('raw/warm/pics/e57*.png')):
        i = os.path.basename(f)[:-4]
        if i not in J(A.D + 'drawn.json'): shutil.copy2(f, f'{M.PNG}/{i}.png'); shutil.copy2(f'raw/warm/prompts/{i}.txt', P); M.finish(i); print(i, 'filed')
def count():
    ok, *_ = rows()
    for g in ('man', 'woman'):
        Q = [p for r, _ in ok for p in r['people'] if p[2] == g]; print(g, len(Q), *({k: round(100 * v / len(Q), 1) for k, v in collections.Counter(p[c] for p in Q).most_common()} for c in (3, 1)))
if __name__ == '__main__': globals()[sys.argv[1]]()
