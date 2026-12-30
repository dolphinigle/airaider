"""One person's pictures: the sound itself by name.  python3 -B one2.py ids..."""
import sys, json; W = sys.argv[1:]; sys.argv = ['x']
import wish as w, lists as L
from sounds import SOUNDS as S
from concurrent.futures import ThreadPoolExecutor
A = '\n'.join(f'  {g}: ' + ', '.join(v) for g, v in L.AMBIENCE.items()); ALL = {x.strip(): k for k, v in S.items() for x in v.split(';')}; AM = [x for v in L.AMBIENCE.values() for x in v]
def go(who):
    q = w.PEOPLE[who]['art']; T = {'work': q['a'] + ' Then: ' + q['b'], **{k: q[k] for k in ('rest', 'leisure', 'talk', 'celebrate', 'surprised', 'angry', 'sad')}}
    ask = 'You are the sound designer of a game with painted people. Below are the pictures of one person. For each say the one sound heard in it, by its exact name from SOUNDS: imagine the picture come alive, and pick what would really be heard. Say "" when it would be quiet: most still poses are. Only when nothing on the list is right, write "other: " and the sound in your own words. "beside": one name from AMBIENCE for something in the picture that sounds even if the person did nothing (a fire, a pot, an animal), mostly "".\nSOUNDS\n' + '\n'.join(f'  {k}: {v}' for k, v in S.items()) + '\nAMBIENCE\n' + A + '\n\nAnswer with only a JSON list, one object a picture: {"picture": "", "sound": "", "beside": ""}\n\n' + f"{w.PEOPLE[who]['name']}. Carries: {w.PEOPLE[who]['kit']}.\n" + '\n'.join(f'{k}: {v}' for k, v in T.items())
    a, _ = w.call(ask); return who, T, a, len(ask.split())
with ThreadPoolExecutor(4) as ex:
    R = list(ex.map(go, W)); json.dump([r[:3] for r in R], open(w.H + '/raw/one2.json', 'w'), indent=1)
    for who, T, a, n in R:
        print('\n##', w.PEOPLE[who]['name'], n, 'words')
        for x in a: print(f"{x['picture']:10} {x['sound'] or '-':38} [{ALL.get(x['sound'], '?' if x['sound'] else '')}] beside: {x['beside'] or '-'}{'' if not x['beside'] or x['beside'] in AM else ' ?'}   <- {T.get(x['picture'])}")
