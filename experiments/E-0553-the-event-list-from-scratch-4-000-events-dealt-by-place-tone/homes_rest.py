"""The last event pictures (D-1103 points 4199, 4205; the designer, 2 January 2027: "you should draw them. theyre planned just need drawn right"): the 170 stories of the homes of the retired (e8099 to e8141) and n0899-1. The steps, readers and rules are rest_art.py's; added: what each home looks like (E-0779's accepted table) and who the retired are.
python3 homes_rest.py deal -> table/art/gentle/h01../ids.json ; RUN=1 python3 homes_rest.py one h01 (plan, reader, prompts) ; then gentle_draw.sh h01 $(ids) ; gentle_file.py new ID.."""
import glob, json, os, sys
import rest_art as R
G = R.G; T = {r['id']: r for r in json.load(open(glob.glob('../E-0779-*/table.json')[0]))}; key = lambda s: s.lower().replace("'", '').replace(' ', '-')
HOME = {}
for e in R.ALL:
    if 'e8099' <= e['id'] <= 'e8141' and len(e['id']) == 5: HOME[e['id']] = T[key(next(w['home'] for w in e['when'] if w['t'] == 'retired'))]
G.NOTE += '''These stories are about {A}, a mercenary of ours who has retired and now lives in the home named in the story. {A} is healthy, strong, content and no older than the others: an attractive grown adult, never grey, bent or frail. {A} wears plain everyday clothes that suit the home, no armour and no weapon, unless the story has one; {B} is one of our mercs and dressed as one.
"The home" tells what that place looks like. Where the story happens there, the picture shows it just so; where {A} comes to visit or only sends something, the picture is in our fort, and something they bring shows where they come from. A letter alone is no picture: show what it tells, or the people with the thing that came with it.
'''
old = R.rows
def rows(ids):
    L = old(ids)
    for r in L:
        h = HOME.get(r['id'].rsplit('-', 1)[0])
        if h: r['why'] += f". The home: {h['concept']}"
    return L
G.rows = rows
def lost(): return [f"{e['id']}-{c.get('v') or k}" for e in R.ALL if (e['id'] in HOME or e['id'] == 'n0899') for k, c in enumerate(e['cards'], 1) if not os.path.exists(f"{R.B}pics/{e['id']}-{c.get('v') or k}.webp")]
def deal():
    L = lost(); ev = []; [ev.append(i.rsplit('-', 1)[0]) for i in L if i.rsplit('-', 1)[0] not in ev]; S = [[] for _ in range(4)]
    for n, e in enumerate(ev): S[n % 4] += [i for i in L if i.rsplit('-', 1)[0] == e]   # every fourth home to a writer, so that the homes of one set differ
    for n, x in enumerate(S, 1): os.makedirs(f'{R.D}h{n:02}', exist_ok=True); json.dump(x, open(f'{R.D}h{n:02}/ids.json', 'w'))
    print(len(L), 'stories', len(ev), 'events', [len(x) for x in S])
def one(n):
    R.PT = 4457; R.WORDS = "you should draw them. theyre planned just need drawn right"; R.one(n)
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
