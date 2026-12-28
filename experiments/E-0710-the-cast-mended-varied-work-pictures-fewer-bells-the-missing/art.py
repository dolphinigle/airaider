"""The pictures of the changed people: jobs and trades get a new splash and fourteen new sprite lines, the bell holders only lose the bell in what they have.
  python3 -B art.py splash | splashread | splashfix | concept | lines | bells   -> splash/*.json, concept/*.json, lines/*.json, bell/*.json"""
from rows import *
import contextlib
NEW = done(); D0 = people(); BIG = [i for i in NEW if D0[i]['how'] != 'only the bell goes']; SMALL = [i for i in NEW if D0[i]['how'] == 'only the bell goes']
LIB = '/mnt/work/airaider/1/experiments'; E20 = glob.glob(LIB + '/E-0620-*')[0]
def mod(t, kind_):
    old = sys.argv; sys.argv = ['write.py', t, kind_]; s = importlib.util.spec_from_file_location('w_' + kind_, E20 + '/write.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = old; return m
def get_old(i):
    """the splash line somebody has now"""
    if KEY[i][0] == 'O': return T.table(i.split('/')[0])[1].get(i.split('/')[1])
    return next((x for x in J(f"{W}/splash/tables/{i.split('/')[0]}.json") if x['id'] == i.split('/')[1]), None)
def plans(t, skip):
    L = [x for x in T.table(t)[1].values()] + (J(f'{W}/splash/tables/{t}.json') if os.path.exists(f'{W}/splash/tables/{t}.json') else []); return [x['plan'] for x in L if f"{t}/{x['id']}" not in skip]
def spl(): return {i: x for f in sorted(glob.glob(ME + '/splash/*.json')) for i, x in J(f).items()}
def runner(kind_, ids, extra, name):
    w = MOD[kind_]; n = len(ids); b = w.system(n); a = f'{len(w.ALL)} catkin men' + (' thralls' if kind_ == 'thrall' else ''); assert a in b, a
    b = b.replace(a, 'more than 6,000 people of all races, men and women'); f = w.FACE; assert f in b; b = b.replace(f, 'eyes, brows, mouth, a blush, the tilt of the head; ears, muzzle, horns, tusks or fangs where they have them')
    b += ('\n"look" of a furry or scaled man opens with the animal he is, in the row\'s own word; a woman\'s gives the hair\'s colour, length and cut, since hair is the first thing that tells two women apart; a dragonkin man\'s names his horns as dragon horns, and his tail. Every woman is a grown woman with an adult face and an adult life behind her. In a leap, a kick or a fall her skirt or coat still covers her.\n- "ears": for an elf only, else "": ' + w.EARS + ' Say nothing of an elf\'s ears in "look".'
          '\nKeep to the row: every garment, colour, mark, restraint and keepsake is the person\'s own; add none and change none. No bells. Nobody rides. Fairies are small floating lights or plainly grown figures.'
          '\nA person with "job in games" is a classic role-playing-game job: at the first glance at this picture a player says its name with joy. Give each the pose and place that this job is loved for, seen through this one person: the death knight broods alone in the cold blue light, the valkyrie stands proud and shapely in her wings of light, the vampire hunter waits on a roof under a full moon. Choose what suits them and never pile it up.')
    F = w.F + ['ears'] if 'ears' not in w.F else w.F
    def row_(i):
        o = json.loads(w.W19.row(NEW[i]) if kind_ == 'thrall' else w.row(NEW[i])); o['id'] = i; o['people'] = ' '.join(reversed(i.split('/')[0].split('-'))); (D0[i]['how'] == 'a classic RPG job') and o.update({'job in games': D0[i]['new']}); return json.dumps(o, ensure_ascii=False)
    def go():
        r = w.P.lastjson(w.P.ask(b, '\n'.join(map(row_, ids)) + extra + '\n\nReply with one JSON object per character, in this order, each on ONE line: {' + ', '.join(f'"{k}"' for k in F) + '}.', effort='medium', writes=False)[0], n); assert [x['id'] for x in r] == ids, 'ids'
        for x in r:
            if isinstance(x['faces'], dict): x['faces'] = list(x['faces'].values())
            assert set(F) <= set(x) and len(x['faces']) == 4 and x['kind'] in ('movement', 'attitude', 'quiet') and x['shape'] in w.SHAPES and (kind_ == 'merc' or bool(x['res']) == (NEW[x['id']]['restraint'] != 'none')) and bool(x['ears']) == x['id'].startswith('elf'), (x['id'], x.get('kind'), x.get('shape'), x.get('res'), x.get('ears'))
            x['pose'] = x['pose'][0].upper() + x['pose'][1:]
        return {x['id']: x for x in r}
    return P.tries(go, name)
FIRST_SP = {i: x for f in sorted(glob.glob(ROOT + '/splash/*.json')) + (sorted(glob.glob(ROOT + '/mercs*/splash/*.json')) if not ME.endswith('mercs') else []) for i, x in J(f).items()} if ME != ROOT else {}
def told(ids, L): L = {**FIRST_SP, **L}; return '\n\nPictures that their races have already; make other ones, in other places:\n' + '\n'.join(f'{t}: ' + ' / '.join(plans(t, set(BIG))) for t in sorted({i.split('/')[0] for i in ids})) + ('\n\nWritten for the others who change; stay well away from them:\n' + '\n'.join(f"- {x['plan']} ({x['shape']}). {x['place']}" for i, x in L.items() if i not in ids) if L else '')
def chunks(L, s): n = max(1, round(len(L) / s)); return [L[k::n] for k in range(n)]
def par(fn, Z, n=4):
    def safe(z):
        try: fn(z)
        except BaseException as e: print('FAILED', z[0], repr(e)[:250], flush=True)
    with cf.ThreadPoolExecutor(n) as ex: list(ex.map(safe, Z))
# the sprite lines run on E-0646's own passes, with the new row and the new splash line put in place of the old ones
_get = T.get
def get(s):
    if s in NEW and s in SP: return {**NEW[s], 'group': R[KEY[s]]['group'].replace('thrall-natural-weapons', 'thrall-melee-natural-or-beast')}, SP[s]
    return _get(s)
RESTS = '- rest: a little narrower than they are tall: most sit, slump, lean, squat, kneel or doze on their feet; whoever lies down has the legs up on something, or hangs over it. Nobody curls up.'
MORE = '\n\nThe cast has far too many of these already, so nobody here does them: curling up, twirling, blowing kisses, tongue out, puffed cheeks, stamping, sitting cross-legged, winking, juggling, puppets, bells, cats. Work: about half of the fighters and casters are at the place named, the others practise their own art; a scene that only this person would have. Someone with "job in games" acts like that job at its best.'
CH = '\n\nThralls: what binds them ("restraints") is on them in every picture and limits what the hands can do; let it play along.'
if __name__ == '__main__':
    c = ARG[0]; SP = spl()
    if c == 'splash':
        os.makedirs(ME + '/splash', exist_ok=True); Z = []; MOD = {k: mod('catkin-man', k) for k in ('merc', 'thrall')}; print([len(MOD[k].F) for k in MOD], flush=True)
        for kind_ in ('merc', 'thrall'):
            L = [i for i in BIG if NEW[i]['kind'] == kind_]; Z += [(f'{kind_}-{k}', kind_, b) for k, b in enumerate(chunks(L, 23))]
        def one_(z):
            f = f'{ME}/splash/{z[0]}.json'
            if not os.path.exists(f): json.dump(runner(z[1], z[2], told(z[2], spl()), 'splash ' + z[0]), open(f, 'w'), indent=0, ensure_ascii=False)
        par(one_, Z, 3); print('END', len(spl()), 'of', len(BIG))
    if c in ('concept', 'lines'):
        T.get = get; _r = T.read
        def read(f):
            s = _r(f); s = re.sub(r'- rest: a little narrower than they are tall, so whoever lies down curls up\.', RESTS, s); return s + MORE + CH
        T.read = read; _row = T.row; T.row = lambda s, **k: _row(s, **k, **({'job in games': D0[s]['new']} if D0[s]['how'] == 'a classic RPG job' else {}))
        _con = T.concepts; T.concepts = lambda: {**_con(), **{x['id']: x for f in glob.glob(ME + '/concept/*.json') for x in J(f)}}
        os.makedirs(f'{ME}/{c}', exist_ok=True); L = [i for i in BIG if i in SP]; random.Random(7).shuffle(L)
        def one_(z):
            f = f'{ME}/{c}/{z[0]}.json'
            if not os.path.exists(f): json.dump(T.write('concept' if c == 'concept' else 'art', z[1], f'{c} {z[0]}'), open(f, 'w'), indent=0, ensure_ascii=False)
        par(one_, list(enumerate(chunks(L, 20 if c == 'concept' else 10))), 4); print('END', sum(len(J(f)) for f in glob.glob(f'{ME}/{c}/*.json')), 'of', len(L))
    if c == 'bells':
        os.makedirs(ME + '/bell', exist_ok=True); KS = ('plan', 'pose', 'place', 'out', 'res', 'kit', 'look'); L = []
        for i in SMALL:
            o = get_old(i) or {}; s = {k: o[k] for k in KS if isinstance(o.get(k), str) and BELL.search(o[k])}; a = {k: v for k, v in A[KEY[i]].items() if isinstance(v, str) and k != 'id' and BELL.search(v)}
            if s or a: L.append((i, {'splash': s, 'sprites': a}))
        print(len(L), 'have the bell in a picture,', sum(bool(x['splash']) for i, x in L), 'in the splash,', sum(bool(x['sprites']) for i, x in L), 'in the sprites', flush=True)
        def one_(z):
            n, B = z; f = f'{ME}/bell/{n}.json'
            if os.path.exists(f): return
            ids = {i: x for i, x in B}
            def go():
                q = P.lastjson(P.ask('You mend picture lines of finished game characters. Each person had a bell, a chime or a gong and has another thing now. Rewrite only the lines given: the new thing takes the bell\'s place and does what THAT thing does in a hand, on a belt or in a fight (a horn is blown, a staff is planted, a trinket is held up); everything else in the line stays word for word where it can, at about the same length. Where the bell was the whole idea, tell the nearest idea with the new thing. "a" and "b" are one movement in one place. No bell, chime or gong is left.', '\n'.join(json.dumps({'id': i, 'who': NEW[i]['twist'], 'new thing': D0[i]['instead'], 'gear': NEW[i]['kit'], 'clothes': NEW[i]['clothes'], **x}, ensure_ascii=False) for i, x in B) + '\n\nReply with one JSON object per person, in this order, each on ONE line: {"id", "splash": {the same keys}, "sprites": {the same keys}}.', effort='low', writes=False)[0], len(B)); assert [x['id'] for x in q] == list(ids), 'ids'
                for x in q:
                    for k in ('splash', 'sprites'): assert set(x[k]) == set(ids[x['id']][k]) and not BELL.search(' '.join(x[k].values())), (x['id'], k, x[k])
                return q
            json.dump(P.tries(go, f'bell {n}'), open(f, 'w'), indent=0, ensure_ascii=False)
        par(one_, list(enumerate(chunks(L, 30))), 4); print('END')
    if c == 'splashfix':
        import work_read as WR
        MOD = {k: mod('catkin-man', k) for k in ('merc', 'thrall')}; f = ME + '/splash-read.json'
        if not os.path.exists(f):
            txt = '\n'.join(json.dumps({'id': i, 'job': D0[i]['new'], 'who': NEW[i]['twist'], 'gear': NEW[i]['kit'], **({'restraint': NEW[i]['restraint']} if NEW[i]['kind'] == 'thrall' else {}), 'picture': x['pose'] + ' ' + x['place']}, ensure_ascii=False) for i, x in SP.items())
            q1 = WR.objs('You look at the big pictures of characters that players collect in a fantasy game, side by side.', txt + '\n\nFind pictures a player would call the same or nearly the same: two people of one job in the same pose or the same place, or any two with the same action and idea. Of each pair or group keep the best and name the others. One JSON object on ONE line each: {"id": "...", "why": "too like <id>: what is the same"}. If there is none, reply NONE.', 'splash alike', 'medium')
            q2 = WR.objs('You check picture briefs of characters of a medieval-fantasy game before a painter paints them. You know nothing else.', txt + '\n\nName only real faults: it does not fit this person or job; the body, the hands or the restraint cannot do it; nobody could tell what is going on; a church, chapel, cathedral or cross; a young person; something sexual or cruel. Odd, funny and magical is welcome. One JSON object on ONE line each: {"id": "...", "why": "under 25 words"}. If there is none, reply NONE.', 'splash sense')
            json.dump([x for x in q1 + q2 if x.get('id') in SP], open(f, 'w'), indent=0, ensure_ascii=False)
        N = collections.defaultdict(list); [N[x['id']].append(x['why']) for x in J(f)]; [print(i, N[i], flush=True) for i in N]
        def two(kind_):
            ids = [i for i in N if NEW[i]['kind'] == kind_]; g = f'{ME}/splash/z-{kind_}.json'
            if os.path.exists(g) or not ids: return
            ex = '\n\nThese pictures were sent back by a reader. Give each another pose and place, or mend it when the note only asks for that:\n' + '\n'.join(f"- {i}: {SP[i]['pose']} {SP[i]['place']} NOTE: {'; '.join(N[i])}" for i in ids) + told(ids, {i: x for i, x in SP.items() if i not in N})
            json.dump(runner(kind_, ids, ex, 'splash again ' + kind_), open(g, 'w'), indent=0, ensure_ascii=False)
        par(lambda z: two(z[0]), [('merc',), ('thrall',)], 2); SP = spl(); print('END'); [print(i, '|', SP[i]['pose'], SP[i]['place']) for i in N]
