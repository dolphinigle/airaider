"""The three prompts as proposed. Prompt 1 = parts.py body + hands, without the hit spot; prompt 2 = effects with what a blow throws up in it, and what pours; prompt 3 = E-0744 swaylook.py.
  python3 -B final3.py   reads prompt 2 and prompt 1 on the trial's people twice -> raw/ans/<u>-<k>-fx|main-<n>.json"""
import parts as P, question as Q
OLDS = '; what a blow throws up belongs to "contact" or the attack, not here.'; assert OLDS in P.TOPIC['effects']
NEWS = '. What a blow throws up counts too, when the tool, the hand or the foot really meets a thing in this picture (sparks off the iron, chips from the log, flour off the dough): "at" is the spot where they meet, and it gets "when": "blow". All others get "when": "always".'
def fx(k, roles, size, hint):
    T = dict(P.TOPIC); P.TOPIC['effects'] = T['effects'].replace(OLDS, NEWS); A = P.SAMPLE['effects']; P.SAMPLE['effects'] = '"effects": [{{"kind": "sparks", "box": [930, 560, 1000, 620], "at": [955, 600], "color": "#ffb040", "strength": 2, "when": "blow"}}]'
    try: return P.text(['life'], k, roles, size, {}, hint)
    finally: P.TOPIC.update(T); P.SAMPLE['effects'] = A
def main(k, roles, size, hint):
    C = Q.CONTACT; Q.CONTACT = ''
    try: q = P.text(['body', 'hands'], k, roles, size, {}, hint)
    finally: Q.CONTACT = C
    return q.replace(', "contact": null', '').replace(', "contact": {"at": [955, 600], "flies": "sparks"}', '')
if __name__ == '__main__':
    from run import *
    def one(z):
        u, k, a, n = z; f = f'{H}/raw/ans/{u}-{k}-{a}-{n}.json'
        if os.path.exists(f): return 1
        fr = load(u)[0]; g = read.G[k]; j = f[:-5] + '.jpg'; at = montage([(m, fr[m]['im']) for m in g], j); size = Image.open(j).size; q = (fx if a == 'fx' else main)(k, g, size, read.hint(u, g) + told(u, g)); assert 'contact"' not in q or a == 'fx', q
        for t in range(4):
            m = {}
            try: d = js(call([(j, '')], q, m))
            except Exception as e: time.sleep(10); continue
            if d and len({c.get('cell') for c in d.get('cells') or []} & set(g)) == len(g): json.dump(dict(answer=d, at=at, size=size, meta=m, words=len(q.split()), tries=t + 1), open(f, 'w')); os.remove(j); return 1
        print('FAILED', z); return 0
    t0 = time.time()
    with X(12) as ex: print(sum(ex.map(one, [(u, k, a, n) for a, N in (('fx', (1, 2)), ('main', (1,))) for n in N for u in U for k in range(3)])), round(time.time() - t0), 's')
