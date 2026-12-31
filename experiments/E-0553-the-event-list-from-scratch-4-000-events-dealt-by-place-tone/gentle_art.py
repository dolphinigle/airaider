"""The new stories' pictures (D-1103 point 4071). The steps, readers and rules of mixed.py and cat_art.py. SET folder table/art/gentle/NAME/, prompts raw/gentle/prompts/ID.txt
RUN=1 python3 gentle_art.py plan NAME ID.. ; python3 gentle_art.py prompts NAME POINT "the designer's words" ; drawn by gentle_draw.sh NAME ID.."""
import json, os, re, sys
import art_lean as A, mixed as X, same
import buildings
P = 'raw/gentle/prompts/'; J, dump, LINE = X.J, X.dump, X.LINE; O = lambda n: f'{A.D}gentle/{n}/'
CAST = {1: 'men only: everybody in the picture is a man, in front and behind, except somebody whom the story itself calls "she"', 2: 'women only: everybody in the picture is a woman, in front and behind, except somebody whom the story itself calls "he"'}
def rows(ids):
    E = {e['id']: e for e in A.everything()}; out = []
    for i in ids:
        e = E[i.rsplit('-', 1)[0]]; k = next(k for k, c in enumerate(e['cards']) if (c.get('v') or k + 1) == int(i.rsplit('-', 1)[1])); r = {**A.row(e, k), 'id': i}; r['v'] = int(i.rsplit('-', 1)[1])
        if r['v'] in CAST: r['who'] += '; ' + CAST[r['v']]
        elif '{A}' not in r['who']: r['who'] = 'men and women'
        r['title'], r['text'] = (x.replace('{nickname}', '{A}') for x in (r['title'], r['text'])); out.append(r)
    return out
def scene(): return {x['id']: x.get('scene') for x in A.load('table/cruel/gentle.jsonl')} | {f"{e['id']}-{c['v']}": c.get('scene') for e in A.load('table/cruel/fresh.jsonl') for c in e['cards']}
NOTE = '''
Each story comes with "the moment": the storyteller's idea of what to show; take it, or a better moment of the same story. The feeling of the story (warm, funny, quiet) is plain in the faces. Nobody is hurt in the picture unless the story itself is about it, and then nothing is shown of wounds or blood.
Thralls may wear the clothes of their former life, or clothes for the work; what marks them varies: an iron collar, cuffs, a cord, or nothing. A merc, a freed one too, has no collar and no cuffs. Where the story does not say whether somebody is a merc or a thrall, they have none either.
'''
def plan(n, *ids):
    os.makedirs(O(n), exist_ok=True); os.makedirs(P, exist_ok=True); R = rows(ids); M = scene(); dump(O(n) + 'in.json', R); f = O(n) + 'plan.jsonl'; got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}
    def fault(e):
        if e['id'] not in got: return 'missing'
        return same.bad(got[e['id']], e) if e['v'] in (1, 2) else X.bad(got[e['id']], e)
    for turn in range(4):
        need = [e for e in R if fault(e)]
        if not need: break
        t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', NOTE + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {e['who']} | {buildings.show(e['title'])}: {buildings.show(e['text'])} " + (f" | the moment: {M[e['id']]}" if M.get(e['id']) else '') + (f" | YOUR LAST TRY WAS WRONG: {fault(e)}" if e['id'] in got else '') for e in need), 'medium', 1500, writes=False)
        got.update({r['id']: r for r in A.lines(t) if r.get('id') in {e['id'] for e in need}}); print('turn', turn, len(got), 'planned; faulty', [(e['id'], fault(e)) for e in R if fault(e)], flush=True); dump(f, LINE(got[e['id']] for e in R if e['id'] in got))
    S = {e['id']: e for e in R}; q, _ = A.ask(X.S, X.ONE + '\n'.join(X.say(got[i], S[i]) for i in got), 'medium', writes=False); Z = [x for x in A.lines(q) if x.get('id') in S]; dump(O(n) + 'read.json', Z)
    for x in Z: print(x['id'], x.get('serious'), x['fault'], '->', x.get('set'))
def prompts(n, point, words):
    from epithets2_art import FLAG
    S = {e['id']: e for e in J(O(n) + 'in.json')}; R = {r['id']: r for r in A.load(O(n) + 'plan.jsonl')}; HAND = J(O(n) + 'hand.json') if os.path.exists(O(n) + 'hand.json') else {}; m = 0
    for x in J(O(n) + 'read.json'):
        i = x['id']; s = {k: w for k, w in (x.get('set') or {}).items() if k in X.KEYS}
        if i in HAND: continue
        if s and all(X.good(k, w) for k, w in s.items()) and not X.lead({**R[i], **s}, S[i]): R[i].update(s); m += 1
        elif x.get('fault'): print('BY HAND', x)
    for i, r in R.items():
        r.update(HAND.get(i, {}))
        if r['behind'] == 'nobody': r['others'] = []
    dump(O(n) + 'set.jsonl', LINE(R.values())); dump(O(n) + 'set-in.json', list(S.values())); A.prompts(f'gentle/{n}/set', '', set(R), P + '{id}.txt')
    for i, r in R.items():
        t = open(P + i + '.txt').read(); s = S[i]
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + X.STIFF + '\n\nThe people: ', 1)
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1) if FLAG not in t else t; assert not re.search(r'\{\w', t) and 'her own figure' not in t, (i, t); open(P + i + '.txt', 'w').write(t)
    dump(O(n) + 'gate.json', [dict(id=i, concept=f"{S[i]['title']}: {S[i]['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']} {r['others']}; {r['mood']}; {r['hour']}; {r['view']}") for i, r in R.items()])
    a = dict(point=int(point), words=words); dump(O(n) + 'art-table.json', dict(table='gate.json', reader=f'A fresh Opus reader: {m} mended.', **({'pilot': dict(ids=list(R), **a)} if len(R) <= 30 else {'approved': a})), 0); print(len(R), 'prompts, mended', m)
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
