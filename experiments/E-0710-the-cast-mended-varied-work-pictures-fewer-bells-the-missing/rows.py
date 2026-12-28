"""The changed people written out: same person (body, face, temper, people, skill), another trade, clothes and gear. unit-art.md sections 3 to 5 quoted whole, big batches side by side.
  python3 -B rows.py write | check | read | fix | show   -> rows.json {table/id: the whole new row}"""
from cast import *
import difflib
DOC = open(ROOT + '/../../docs/design/unit-art.md').read(); sec = lambda h: DOC[DOC.index(h):DOC.find('\n## ', DOC.index(h) + 5)]
row_rules = DOC[DOC.index('### One row'):DOC.index('### Who runs each step')]
SAY = {w[0]: w for w in WANT}; FIELDS = ['name', 'twist', 'personality', 'expression', 'clothes', 'clothingFamily', 'clothingSubtype', 'palette', 'kit', 'variant', 'work']; TH = ['before', 'jobPiece', 'keepsake', 'restraint', 'clothesKind', 'ragsCut']
def people():
    D = {}
    for x in J(ME + '/trades.json'): D[x['id']] = dict(new=x['trade'], becomes=x['becomes'], how='another trade')
    for x in J(ME + '/cast.json'): D[x['id']] = dict(new=x['job'], becomes=x['becomes'], how='a classic RPG job', look=x.get('note') or SAY.get(x['job'], [''] * 4)[2])
    for x in J(ME + '/bells.json'): D.setdefault(x['id'], dict(new='the same trade', becomes=x['who'], how='only the bell goes', instead=x['instead']))
    if ME != ROOT: [v.setdefault('note', x.get('note')) for x in J(ME + '/cast.json') if x.get('note') for v in [D[x['id']]]]
    return D
FIRST = [x for r in ('', '/mercs', '/mercs2', '/dk', '/more', '/more2', '/picks', '/bk') if ROOT + r != ME and os.path.exists(f'{ROOT}{r}/cast.json') for x in J(f'{ROOT}{r}/cast.json')] if ME != ROOT else []   # the rounds before this one
KEY = {k[1]: k for k in R}
def system(kind):
    return ('You write rows of the character table of a turn-based medieval-fantasy mercenary-company game: hundreds of finished, attractive, clearly different people that players collect and love. The guide below is the table\'s own. Follow it word for word.\n\n' + row_rules + '\n\n' + sec('## 3. Who is drawn') + '\n\n' + sec('## 4. The concept') + ('\n\n' + sec('## 5. Thralls') if kind == 'thrall' else '') +
      '''\n\nTHIS JOB. Each person below stands in the table already. Their id, race, gender, temper family, disposition, body, face, height, marks and skill or fighting style STAY; "change" says what they become.
- "a classic RPG job": a player must know the job at one glance from the outfit and the gear alone, before reading the name, and still see this very person. "look" says what players know it by: use what suits them, two or three things, never all of it. The gear stays within their fighting style or work skill.
- "another trade": an ordinary trade told with the same love; clothes and tools of that trade, nothing left of the old one.
- "only the bell goes": change only the words that named the bell, in every field where it stands, and put "instead" in its place; every other word stays exactly as it is.
Keep the clothing family when it suits; otherwise another. The palette may change with the outfit. A thrall wears a thrall's clothes: rags, or the worn-out outfit of the old life (a beaten death knight in the battered remains of black plate), and keeps the restraint unless the new gear makes it impossible. Nothing is forced: leave out whatever does not suit the person. No bell, bee, puppet, lamp-lighting, grave or juggling. Nobody rides; nothing bleeds; no writing that must be read; everyone is grown. First sketch all of them in a few words and read the sketches side by side: no two outfits, silhouettes, colour schemes or names of this batch may look alike.''')
def old(i): r = R[KEY[i]]; return {k: v for k, v in r.items() if k not in ('group', 'poses')}
def need(i): return FIELDS + (TH if R[KEY[i]]['kind'] == 'thrall' else [])
WORK = {'punisher': 'Punisher', 'overseer': 'Overseer', 'priest': 'Priest', 'mage': 'Mage', 'gladiator': 'Gladiator', 'marksman': 'Marksman'}
def bad(i, x, d):
    b = [f for f in need(i) if f not in x]
    if b: return ['missing ' + ', '.join(b)]
    r = R[KEY[i]]; n = lambda s: len(str(s).split()); t = ' '.join(str(x[f]) for f in need(i))
    if BELL.search(t): b.append('a bell: ' + BELL.search(t).group(0))
    u = re.sub(r'riding (?:boots?|coat|cloak|trousers|breeches|gloves?|jacket|dress|skirt)', '', t)
    if d['how'] != 'only the bell goes' and NO.search(u): b.append('word: ' + NO.search(u).group(0))
    if len(x['palette']) != 3 or not all(re.fullmatch(r'#[0-9a-fA-F]{6}', p[1]) for p in x['palette']): b.append('palette: three [name, "#rrggbb"]')
    if d['how'] != 'only the bell goes':
        if not 28 <= n(x['clothes']) <= 85: b.append(f'clothes {n(x["clothes"])} words, 35 to 70')
        if not 6 <= n(x['kit']) <= 32: b.append(f'kit {n(x["kit"])} words, 8 to 25')
        if not 10 <= n(x['twist']) <= 30: b.append('twist 12 to 25 words')
    if r['kind'] == 'thrall' and not x['name'].endswith('thrall'): b.append('a thrall\'s name ends with thrall')
    if r['kind'] == 'merc' and 'thrall' in x['name']: b.append('a merc is no thrall')
    if r['kind'] == 'thrall' and 'leather' in str(x.get('restraint')): b.append('no leather in the restraint')
    if ':' not in x['work']: b.append('work: "<Job>: what they do"')
    return b
def one(z):
    kind, k, ids, D, extra = z; f = f'{ME}/rows/{kind}-{k}.json'
    if os.path.exists(f): return
    rows = '\n'.join(json.dumps({'person': {**old(i), 'id': i}, 'change': D[i]}, ensure_ascii=False) for i in ids); base = rows + extra + '\n\nReply with one JSON object per person, in this order, each on ONE line: {"id" (whole, as given), ' + ', '.join(f'"{x}"' for x in need(ids[0])) + '}. "clothes" 35 to 70 words, "kit" 8 to 25, "twist" 12 to 25, "work" as "<Job>: ..." with the same <Job> as before (a new trade within a work skill keeps the skill\'s name).'
    keep, why = {}, {}
    def take(m, n):
        q = [x for x in P.lastjson(P.ask(system(kind), m, effort='medium', writes=False)[0], n)]
        for x in q:
            i = x['id'] if x['id'] in ids else None   # the whole id: "single-weapon-2" stands in many tables
            if not i: continue
            b = bad(i, x, D[i])
            if b: why[i] = (b, x)
            else: keep[i] = {**old(i), **{g: x[g] for g in need(i)}}; why.pop(i, None)
        assert len(keep) + len(why) >= .8 * len(ids)
    P.tries(lambda: take(base, len(ids)), f'rows {kind} {k}'); [why.setdefault(i, (['missing'], {'id': i})) for i in ids if i not in keep]
    for _ in range(3):
        if not why: break
        m = base + '\n\nANSWERED ALREADY; only these rows broke a rule:\n' + '\n'.join(f'- {json.dumps(x, ensure_ascii=False)}  RULE: {"; ".join(b)}' for b, x in why.values()) + f'\n\nReply only with these {len(why)}, whole and mended.'
        P.tries(lambda: take(m, len(why)), f'rows {kind} {k} mend {len(why)}')
    if why: print('LEFT', {i: b for i, (b, x) in why.items()}, flush=True)
    json.dump(keep, open(f, 'w'), indent=0, ensure_ascii=False)
def batches(D):
    B = []
    for how, size in (('a classic RPG job', 16), ('another trade', 16), ('only the bell goes', 24)):
        for kind_ in ('merc', 'thrall'):
            L = [i for i in D if D[i]['how'] == how and R[KEY[i]]['kind'] == kind_]; n = max(1, round(len(L) / size)) if L else 0
            names = '\n\nEVERYBODY who gets a classic RPG job, here and in the other batches (stay clear of the others\' look):\n' + '\n'.join(f"- {v['new']}: {v['becomes']}" for v in [*D.values(), *(dict(new=x['job'], becomes=x['becomes'], how=how) for x in FIRST)] if v['how'] == how) if how == 'a classic RPG job' else ''
            B += [(kind_, f'{how.split()[-1]}-{j}', L[len(L) * j // n:len(L) * (j + 1) // n], D, names) for j in range(n)]
    return B
def done(): return {i: x for f in sorted(glob.glob(ME + '/rows/*.json')) for i, x in J(f).items()}
if __name__ == '__main__' and ARG[:1] == ['write']:
    os.makedirs(ME + '/rows', exist_ok=True); D = people(); B = batches(D); print(len(D), 'people', [(b[0], b[1], len(b[2])) for b in B], flush=True)
    def safe(b):
        try: one(b)
        except BaseException as e: print('FAILED', b[:2], repr(e)[:200], flush=True)
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(safe, B))
    print('END', len(done()))
