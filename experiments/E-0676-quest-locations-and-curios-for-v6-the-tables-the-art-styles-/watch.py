"""E-0676: the checks of a drawing run, for what is drawn and not checked yet: look (beside its row), floor (rooms), then a list of what Haiku calls wrong. watch.py [seconds, default 90] ; raw/play/check/state.json keeps what is done; watch.py report"""
from pic import PIC
import json, os, re, sys, time, glob, first as X, check_pics as K, floor as FL, stage
from look import ask
from concurrent.futures import ThreadPoolExecutor
P = 'raw/play/check/state.json'; S = json.load(open(P)) if os.path.exists(P) else {}
ROOM = """A background for a side-view fantasy game; the squad will stand on the empty floor in front. It should show: {concept} More exactly: {words}
Report ONLY faults that a player would notice. Extra props, other light, other colours, a missing small detail or a richer scene are all FINE. The faults:
A the main thing of the first sentence is missing or cannot be recognised
B people or living animals (statues, carvings and pictures of them are fine)
C readable letters or numbers
D a solid thing stands on the bottom tenth of the picture, where the squad walks
E something is plainly broken by the painter: melted, cut in half, floating without reason
Think shortly. Last line: OK, or FAULT, the letter and what, in one sentence."""
CURIO = """A sheet of game props{two}, each twice: on the left as it is found, on the right after a hero has dealt with it.
{rows}
Report ONLY faults that a player would notice. A missing shadow, "floating" on the empty background, other colours, more or fewer small parts are all FINE. The faults:
A the thing, person or animal cannot be recognised, or is another kind than described (furry men with animal heads stay so)
B left and right are not the same thing or person, or clearly not the same size
C the right one does not show that it is done: the box, coins or prize are still there, the way is still blocked, the person is not tied or not freed as described
D a person who is not clearly a grown adult, or has a wrong number of arms, legs or hands
E something is cut off by the edge of the sheet, or there are readable letters
F it stands on a drawn piece of ground, paving or a plinth that is not described
Think shortly, look at each picture once more before you call a fault. Last line: OK, or FAULT, the letter and what, in one sentence."""
def look(s, d):
    f = f'raw/play/check/{s}.jpg'; im = K.Image.open(PIC(f'raw/pics/{s}.png')).convert('RGBA')
    if '-r' in s: r = next(r for r in d['rooms'] if r['picture'] == s); b = stage.sky(*im.size).convert('RGBA'); b.alpha_composite(im); b.convert('RGB').save(f, quality=88); q = ROOM.format(**r)
    else:
        Q = [q for q in d['curios'] if X.sheet_of(q['picture']) == s]; K.wide(s) if '-w' in s else stage.cut(s); K.grey(im).save(f, quality=90)
        q = CURIO.format(two=', two things in two rows' if len(Q) == 2 else '', rows='\n'.join((('Top row. ', 'Bottom row. ')[i] if len(Q) == 2 else '') + f"Left: {q['words']['before']} Right: {q['words']['after']}" for i, q in enumerate(Q)))
    A = [ask(q, f)]
    if 'FAULT' in A[0].strip().splitlines()[-1]: A.append(ask(q, f))   # a fault counts when it is seen twice
    l = [a.strip().splitlines()[-1] for a in A]; return 'OK' if any('FAULT' not in x for x in l) else 'FAULT ' + ' // '.join(x.replace('FAULT', '').strip(' ,:*') for x in l)
def go(s):
    if time.time() > END: return
    try: _, d, T = X.rows(s[:4]); e = dict(rooms=[x for x in d['rooms'] if x.get('picture')], curios=[q for q in d['curios'] if q.get('picture')]); v = look(s, e); f = FL.go(s) if '-r' in s else ''
    except Exception as x: v, f = f'ERROR {x!r}', ''
    return s, dict(look=v, floor=f, when=os.path.getmtime(PIC(f'raw/pics/{s}.png')))
if __name__ == '__main__':
    if sys.argv[1:] == ['report']:
        R = {s: v for s, v in S.items() if v['look'] != 'OK' or 'FAIL' in v['floor']}; print(len(S), 'looked at,', len(R), 'with a remark')
        for s in sorted(R): print(s, R[s]['look'][:330], '| FLOOR ' + R[s]['floor'][:120] if 'FAIL' in R[s]['floor'] else '')
        sys.exit()
    END = time.time() + float((sys.argv[1:] or [90])[0]); J = [s for s in sorted(os.path.basename(f)[:-4] for f in glob.glob('raw/pics/q*-*.png')) if s not in S or S[s]['when'] < os.path.getmtime(PIC(f'raw/pics/{s}.png'))]; J = [s for s in J if time.time() - os.path.getmtime(PIC(f'raw/pics/{s}.png')) > 5]
    with ThreadPoolExecutor(10) as ex:
        for r in ex.map(go, J):
            if r: S[r[0]] = r[1]
    json.dump(S, open(P, 'w')); print(len(J), 'were waiting,', len(S), 'looked at in all')
