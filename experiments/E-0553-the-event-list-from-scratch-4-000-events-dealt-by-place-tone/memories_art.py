"""The pictures of the important memories' events (D-1103 points 3432, 3436; the designer: "the memory stories seem fine. pls pilot 5"): one a event, of a mixed variant.
python3 memories_art.py build NAME ; RUN=1 python3 art_lean.py write NAME ; memories_art.py show|table|prompts NAME.. ; draw: P=raw/memories/prompts O=raw/memories/pics through the gate"""
import json, os, sys
import art_lean as A, art_run as RU, memories as M
R = 'raw/memories/'; V = dict(first=3, lost1=3, lost2=4, lost3=3, nightmare1=4, nightmare2=3, nightmare3=4, nightmare4=3, nightmare5=4, nightmare6=3, captive1=4, captive2=3, captive3=3, captive4=4, skill1=4, skill2=3, skill3=3, skill4=4, injury1=3, injury2=4, injury3=3, injury4=4, injury5=3)
NOTE = '''About this table. Each is a small story in the company's newspaper about something it will remember. The player may be in any land and at any size of fort, so name no land, and keep our own rooms plain ("a plain stone cell", "a long wooden table in our hall").
- Paint the moment that makes the story worth telling, with something happening in it; what the story turns on is large and in the middle.
- The one who leads the story is the first of "people" and the one the picture is about; the other has their part in the moment, plain to see. Give each main person an age from twenty-five up, the slender and round-faced ones from thirty, and what they do right now with what they feel.
- "who is in it" is strict: a man and a woman among the main people, as the story has them.
- A quest that was lost or won is never shown, nor an enemy, blood or an open wound. A hurt part is bandaged, clean and white.
- A captive is a proud adult in their own clothes, iron cuffs at most; never hot, never cruel.
- In the stories of somebody who has become very good at their work, the picture must not show which work it is (it may be fighting, cooking, healing or a craft): the rolled-up sleeves, the faces and who is watching tell it; the work itself is out of the picture or hidden behind a back.
- Tails and ears whole, two arms each.
'''
ev = lambda: dict([('first', next(e for e in A.everything() if e['id'] == 'n0864'))] + [(f'{k}{n}', e) for (k, n), e in zip(M.KEYS, M.events())])
def build(name):
    E = ev(); out = []
    for k in E: r = A.row(E[k], V[k] - 1); r['why'] = E[k]['row'] + (f": {E[k]['thing']}" if E[k]['thing'] else ''); out.append(r)
    A.save(name, out); open(A.D + name + '-note.txt', 'w').write(NOTE)
def rows(N): return [(r, S[r['id']]) for n in N for S in [{e['id']: e for e in json.load(open(A.D + n + '-in.json'))}] for r in A.load(A.D + n + '.jsonl')]
def show(N):
    for r, s in rows(N): print('\n' + r['id'], RU.fault(r, s) or 'ok', '|', s['title'] + ':', s['text'], '\n  ', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
def table(N):
    P = lambda r: '; '.join(f"{p[0]}: {p[1]} {p[2]}, {p[3]}" + (f' ({p[4]})' if p[4] else '') for p in r['people']); O = lambda r: ', '.join(o if isinstance(o, str) else f'{o[0]} ({o[1]})' for o in r['others'])
    L = [dict(id=r['id'], concept=s['title'] + ': ' + s['text'], artConcept=f"{P(r)}. {r['place']}; {r['hour']}; {r['mood']}; {r['view']}." + (f' Further back: {O(r)}.' if r['others'] else '')) for r, s in rows(N)]
    json.dump(L, open('table/memories/art-table.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'rows for the gate')
def prompts(N):
    [os.makedirs(R + d, exist_ok=True) for d in ('prompts', 'pics')]
    for n in N: A.prompts(n, '', [r['id'] for r in A.load(A.D + n + '.jsonl')], R + 'prompts/{id}.txt')
if __name__ == '__main__':
    a = sys.argv; dict(build=lambda: build(a[2]), show=lambda: show(a[2:]), table=lambda: table(a[2:]), prompts=lambda: prompts(a[2:]))[a[1]]()
