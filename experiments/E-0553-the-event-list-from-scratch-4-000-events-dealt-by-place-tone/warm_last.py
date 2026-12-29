"""The last clean-up of the heartwarming events, after every table is cleared -> table/warm/last.json {"hNN/n.v": {title, text, sprites}}, laid over the cleared tables by warm_final.join().
RUN=1 EVD=table/run/ python3 warm_last.py mend | titles
mend: what still has a doubt; variants 1 and 2 may get a new story, 3 and 4 (their pictures are planned or drawn) only clearer words for the same scene. titles: one used twice, or by an older event, gets another."""
import collections, glob, json, os, sys
os.environ.setdefault('EVD', 'table/run/')
from concurrent.futures import ThreadPoolExecutor
import warm_final as W, warm_twins as T
STEP = int(os.environ.get('STEP', 28)); F = 'table/warm/last.json'; L = lambda: json.load(open(F)) if os.path.exists(F) else {}; save = lambda x: json.dump(x, open(F, 'w'), indent=0, ensure_ascii=False)
N = [f[-9:-6] for f in sorted(glob.glob(T.C + 'h??.jsonl'))]; ck = lambda n, c: f"{n}/{c['n']}.{c['v']}"
def cards(o): return {ck(n, c): {**c, **o.get(ck(n, c), {})} for n in N for c in W.rd(f'{T.C}{n}.jsonl')}
def mend():
    import guide, warm_write as WW, four; from llm import ask, lines
    o = L(); C = cards(o); Q = {n: W.load(n)[:2] for n in N}
    def chunk(K):
        def tell(k):
            c = C[k]; E, S = Q[k[:3]]; e = E[c['n']]; free = c['v'] < 3
            return f"{k} [when: {e['needs'] or 'any week'}] [{e['star']}★ {e['side']}] [effect: {e['effect']}] {e['general']}\n   who: {four.sexes(S[c['n']])[c['v'] - 1]}\n   now: {c['title']}: {c['text']}\n   A READER: {'; '.join(c['doubt'])}\n   YOU MAY: {'write a new story, quite another trouble and another kindness' if free else 'only find clearer, truer words for this same scene with the same people doing the same thing (its picture is drawn)'}" + ('\n   the other three: ' + ' // '.join(f"{C[x]['title']}: {C[x]['text']}" for x in (f"{k[:-1]}{v}" for v in range(1, 5)) if x != k) if free else '')
        q = ('These little stories of the game are nearly finished; a reader still marked each of them. Mend each one so that nobody would stumble over it: a small, believable thing that real people do for each other, told so that it is clear on one read. Where the mark is a mere matter of taste, leave the story out of your answer.\nThe trigger, the star, the side, the effect and who is in it (man or woman) stay; everybody else is named by what they are.' + WW.WARM
             + '\n\nThe text is 18 to 36 words, two or three short plain sentences; it is read alone, so it says the trait as the reason; it needs nothing the trigger does not name (no season, no building, no tie between the two); it is always clear who "he" and "she" is; only grown-up people; the last sentence is about the people. A title of two to five words, what happened.\n\n' + '\n\n'.join(map(tell, K))
             + '\n\nOne JSON line for each and nothing else: {"id":"h01/2.3","title":"..","text":"..","sprites":{"A":"walk"}} ; the sprites only from: idle, talk, walk, work, leisure, rest, sad, celebrate, attack, angry, surprised.')
        M = {x['id']: x for x in lines(ask(guide.text(), q, 'medium')[0]) if x.get('id') in K and x.get('text')}
        R = {x['id']: x for x in lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', 'Read each little story as a player would. For each one JSON line and nothing else: {"id":"h01/2.3","warm":1 to 5 (does it warm the heart),"sense":1 to 5 (would people really do this, and is it clear on one read),"fault":"in ten words, or empty"}\n\n' + '\n'.join(f"{k} [{Q[k[:3]][0][C[k]['n']]['needs'] or 'any week'}] {t['title']}: {t['text']}" for k in K for t in [M.get(k, C[k])]), 'low', writes=False)[0]) if x.get('id') in K}
        out = {}
        for k, m in M.items():
            r = R.get(k, {}); c = {**C[k], 'title': m['title'], 'text': m['text']}; f = W.code(Q[k[:3]][0][c['n']], c, four.sexes(Q[k[:3]][1][c['n']])[c['v'] - 1])
            if min(r.get('warm') or 0, r.get('sense') or 0) >= 4 and not f: out[k] = dict(title=m['title'], text=m['text'], sprites=m.get('sprites') or C[k]['sprites'])
        print(len(K), 'marked,', len(M), 'mended,', len(out), 'good; still low:', [(k, r.get('warm'), r.get('sense'), r.get('fault')) for k, r in R.items() if k not in out and min(r.get('warm') or 5, r.get('sense') or 5) < 4], flush=True); return out
    K = [k for k, c in C.items() if 'text' not in o.get(k, {}) and [d for d in c.get('doubt', []) if c['v'] < 3 or not d.startswith('as ')]]
    with ThreadPoolExecutor(4) as ex:
        for out in ex.map(chunk, [K[i:i + STEP] for i in range(0, len(K), STEP)]): o.update(out); save(o)
    print(len(K), 'marked,', len(o), 'in last.json')
def titles():
    from llm import ask, lines; import guide
    for turn in range(4):
        o = L(); C = cards(o); old = {c['title'].lower() for q in ('four', 'one') for e in W.rd(f'table/final/{q}.jsonl') if not e.get('src', '').startswith('warm/') for c in e['cards']} | {c['title'].lower() for e in W.rd('table/warm/pilot.jsonl') for c in e['cards']}; seen = set(); K = []
        for k, c in C.items():
            t = c['title'].lower(); (K.append(k) if t in old or t in seen else seen.add(t))
        print('titles taken or twice', len(K), flush=True)
        if not K: break
        def chunk(K):
            return lines(ask(guide.text(), 'Each of these little stories needs another title: its title is used by another story. Two to six plain words, what happened, with something in it that only this story has (the thing, the person, the place), in the manner of the old one; "he" and "she" only as the story has them.\n\n' + '\n'.join(f"{k} {C[k]['title']}: {C[k]['text']}" for k in K) + '\n\nOne JSON line for each and nothing else: {"id":"h01/2.3","title":".."}', 'low')[0])
        with ThreadPoolExecutor(4) as ex:
            for X in ex.map(chunk, [K[i:i + 60] for i in range(0, len(K), 60)]):
                for x in X:
                    if x.get('id') in K and x.get('title') and x['title'].lower() not in old | seen: seen.add(x['title'].lower()); o.setdefault(x['id'], {})['title'] = x['title']
        save(o)
if __name__ == '__main__': globals()[sys.argv[1]]()
