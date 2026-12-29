"""Eight new events, so that every body type of women and of men has two again (D-1103, the designer 2026-12-29: "draft and write the events so the plump etc all back to 2 events per bodyt ype").
RUN=1 python3 body_new.py write   two different events a slot, six stories each -> table/bodyev/raw.jsonl ; read = fresh readers (sense, the body as the cause, told already) -> read.jsonl ; show ; pick = pick.json (chosen by hand) -> new.jsonl, with the code checks"""
import collections, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import guide
from llm import ask, lines
O = 'table/bodyev/'; os.makedirs(O, exist_ok=True); rd = lambda f: [json.loads(l) for l in open(f)]
SLOT = {  # id: (needs, word, sex, star, side, what the body is)
 'mature1': ('{A} is a woman and a merc with a mature body', 'mature', 'woman', 1, 'good or bad'), 'mature2': ('{A} is a woman and a merc with a mature body', 'mature', 'woman', 2, 'good'),
 'plump2': ('{A} is a merc with a plump body', 'plump', 'woman', 2, 'good'), 'toned1': ('{A} is a merc with a toned body', 'toned', 'woman', 1, 'good or bad'),
 'muscular2': ('{A} is a woman and a muscular merc', 'muscular', 'woman', 2, 'good'), 'thick1': ('{A} is a merc with a thick body', 'thick', 'woman', 1, 'good or bad'),
 'slender1': ('{A} is a man and a slender merc', 'slender', 'man', 1, 'good or bad'), 'slender2': ('{A} is a man and a slender merc', 'slender', 'man', 2, 'good')}
LOOK = {('mature', 'woman'): 'a woman in her forties or fifties, seasoned and still beautiful: fine lines at her eyes and mouth, or some grey in her hair. People see at once that she is no longer young.', ('plump', 'woman'): 'a chubby woman, like a friendly innkeeper: evenly soft all over, full cheeks, soft arms, a thick waist, broad hips; never very fat.', ('toned', 'woman'): 'slim, firm and fit, with a flat stomach and only a hint of muscle. Light and quick, never big or bulky.', ('muscular', 'woman'): 'clean, clearly visible muscle on her arms and legs and a hard stomach, and still a beautiful woman. You see her strength before she does anything.', ('thick', 'woman'): 'full, strong thighs and wide hips under a clear waist and a flat stomach. It is the legs and hips that people notice, never a belly.', ('slender', 'man'): 'slim and graceful: long legs, a narrow waist, a dancer\'s light muscle. Elegant, not starved and not wiry.'}
def told(): return [e for e in rd('table/final/four.jsonl') if e['row'] == 'Build']
def tell(e): return f"[{e['needs']}] {e['star']}★ {e['side']}, {e['effect']}: {e['general']}\n" + '\n'.join(f"   {c['title']}: {c['text']}" for c in e['cards'])
def effects():
    n = collections.Counter(e['effect'] for e in rd('table/final/four.jsonl') if e['star'] < 3 and e['kind'] == 'drawn' and '{B}' not in e['effect'] and 'thrall' not in e['effect']); return ' | '.join(k for k, _ in n.most_common(70))
def write():
    T = '\n'.join(map(tell, told())); F = effects()
    def one(k):
        needs, w, sex, star, side = SLOT[k]
        q = f'''Think up and write events that come because of one merc's body type.

The trigger: "{needs}". What {w} means for a {sex}: {LOOK[w, sex]}
The star: {star}★. Good or bad for us: {side}.

Write THREE different events for this trigger. Each is one general happening that the body causes, with its own effect, told in SIX separate stories: the same general happening and the same effect, six different incidents at different places with different people. The body is the plain reason for what happens, said in the text in natural words that a player connects with "{w}" (the word itself in at least four of the six). Take it from {sex if sex == 'man' else 'woman'} to person: what somebody with this body can do, wear, reach, is taken for, is asked for; how others treat them. {{A}} is a grown {sex} and a mercenary, respected in the company; the body is attractive and never the butt of a joke. The other people in a story are men or women as it suits, and never have a name.
- Every story makes sense at once: each step follows plainly from the one before, and the effect comes out of it honestly. No story needs a season, a building of ours or a thing the trigger does not name.
- 22 to 38 words, two to four short plain sentences. It is read alone. The last sentence says plainly what came of it.
- The title: two to five words, what happened.
- "sprite": how {{A}} stands in the picture strip, one of: idle, walk, talk, work, attack, rest, leisure, celebrate, sad, angry, surprised.
The effect is one of these, word for word (or the same with another good of the game): {F}

All events about bodies that the game tells already. None of these moments, prizes or tricks comes again, and nothing that is one of them with the body changed (no contest won, no dress that only fits one, no sculptor's model, no small window, no wrestling or tug of war once more):
{T}

One JSON line for each event, nothing else:
{{"n":1,"star":{star},"side":"good","general":"one plain sentence for the whole event","effect":"...","cards":[{{"title":"...","text":"...","sprite":"..."}}]}}'''
        return [dict(slot=k, **{**x, 'n': i}) for i, x in enumerate(lines(ask(guide.text(), q, 'medium')[0]), 1)]
    with ThreadPoolExecutor(3) as ex: R = [x for r in ex.map(one, SLOT) for x in r]
    open(O + 'raw.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R); print(len(R), 'events', sum(len(x['cards']) for x in R), 'stories')
def read():
    import lands as L
    R = rd(O + 'raw.jsonl'); C = [(f"{x['slot']}.{x['n']}.{i}", x, c) for x in R for i, c in enumerate(x['cards'], 1)]; N = L.nearest([c['title'] + ' ' + c['text'] for _, _, c in C], 3)
    def one(k):
        P = [(i, x, c, n) for (i, x, c), n in zip(C, N) if x['slot'] == k]; w, sex = SLOT[k][1:3]
        q = f'You read stories for a game for the first time, as a player would. Each is one event card about a merc. The trigger is that the merc has a {w} body: {LOOK[w, sex]}\nJudge every story strictly by itself:\n- "sense": 1 to 5. 5 = I read it once and believed it, each step follows; 3 = I had to think or doubt a link; 1 = nonsense.\n- "body": 1 to 5, how plainly the {w} body is the reason for what happens (5 = without it the story could not happen; 2 = any merc would do).\n- "effect": true when what comes of it follows honestly from the story.\n- "worse": anything that reads as mocking the body, silly, a gag, crude or odd English; else "".\n- "like": the id or title of another story, here or among those listed under it, that tells the same moment; else "".\n- "good": 1 to 5, how much you liked it.\nOne JSON line each: {{"id":"...","sense":5,"body":5,"effect":true,"worse":"","like":"","good":4}}\n\n' + '\n'.join(f"{i} [{x['effect']}] {c['title']}: {c['text']}\n" + '\n'.join('      near: ' + str(b)[:260] for _, b in n) for i, x, c, n in P)
        return lines(ask('You are a careful first-time reader of a fantasy game. JSON lines only.', q, 'medium', writes=False)[0])
    with ThreadPoolExecutor(3) as ex: V = [x for r in ex.map(one, SLOT) for x in r]
    open(O + 'read.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in V); print(len(V), 'read')
def show():
    V = {v['id']: v for v in rd(O + 'read.jsonl')} if os.path.exists(O + 'read.jsonl') else {}
    for x in rd(O + 'raw.jsonl'):
        print(f"\n## {x['slot']}.{x['n']} {x['star']}★ {x['side']} [{x['effect']}] {x['general']}")
        for i, c in enumerate(x['cards'], 1): v = V.get(f"{x['slot']}.{x['n']}.{i}", {}); print(f"  {i}. {v.get('sense')}/{v.get('body')}/{v.get('good')}{'' if v.get('effect', True) else ' NOEFFECT'} {c['title']}: {c['text']} <{c['sprite']}>", ('| ' + str(v.get('worse')) if v.get('worse') else ''), ('~ ' + str(v.get('like')) if v.get('like') else ''))
PICK = {'mature1': (2, 3, 6, 4, 2), 'mature2': (1, 4, 1, 2, 5), 'plump2': (1, 3, 5, 1, 2), 'toned1': (2, 4, 6, 2, 1), 'muscular2': (2, 4, 1, 6, 2), 'thick1': (3, 4, 6, 3, 1), 'slender1': (1, 3, 6, 4, 1), 'slender2': (2, 3, 5, 4, 6)}  # event, then its four stories
MEND = {}
def pick():
    R = {(x['slot'], x['n']): x for x in rd(O + 'raw.jsonl')}; L = rd('table/final/four.jsonl'); DO = {}; [DO.setdefault(e['effect'], e['does']) for e in L]; old = {c['title'].lower() for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') for c in e['cards']}; out = []
    for k, (n, *S) in PICK.items():
        x = R[k, n]; needs, w, sex, star, _ = SLOT[k]; C = [dict(v=v, who='{A} a ' + sex, title=c['title'], text=c['text'], sprites={'A': c['sprite']}) for v, c in enumerate((x['cards'][i - 1] for i in S), 1)]; [c.update(MEND.get(f"{k}-{c['v']}", {})) for c in C]
        out.append(dict(id=k, src='body/' + k, kind='drawn', cat="One unit's own nature", row='Build', thing=w.capitalize(), star=star, side=x['side'], needs=needs, when=[{'t': 'body', 'u': 'A', 'is': w}], general=x['general'], effect=x['effect'], does=DO.get(x['effect']) or 'NO SUCH EFFECT', cards=C, slot=next(e.get('slot') for e in L if e['row'] == 'Build')))
        for c in C:
            t = c['title'] + ' ' + c['text']; m = re.search(r'\d|—|\b(child\w*|kids?|boys?|girls?|bab(y|ies)|giants?|spring|summer|autumn|winter|snow\w*|harvest)\b', t, re.I)
            for bad in filter(None, [m and m[0], c['title'].lower() in old and 'title is taken', '{A}' not in c['text'] and 'no {A}', not 18 <= len(c['text'].split()) <= 42 and f"{len(c['text'].split())} words"]): print('  !', k, c['v'], bad)
    open(O + 'new.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in out); print(len(out), 'events'); [print(e['id'], e['star'], e['side'], e['effect'], e['does'], [c['title'] for c in e['cards']]) for e in out]
FIRST = 5751
def put_in():  # the eight accepted events, after the epithets'; called by finalize.py, safe to run twice
    p = 'table/final/four.jsonl'; L = [e for e in rd(p) if not e['src'].startswith('body/')]; assert max(e['id'] for e in L) == f'e{FIRST - 1}', max(e['id'] for e in L); N = rd(O + 'new.jsonl')
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L + [{**e, 'id': f'e{FIRST + k}'} for k, e in enumerate(N)]); print(len(N), 'new body events')
if __name__ == '__main__': dict(write=write, read=read, show=show, pick=pick)[sys.argv[1]]()
