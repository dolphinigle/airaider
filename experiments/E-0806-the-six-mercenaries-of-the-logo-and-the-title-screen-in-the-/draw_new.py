"""The six written out in full and drawn, from E-0784 draw_new.py (E-0763 draw_pilot.py). Their lines are in pilot/lines.json, the pictures they must look like in raw/ref (REF).
  python3 -B draw_new.py rows | splash | prompts      -> pilot/rows.json, pilot/splash.json, prompts/*.txt, art-table.json; then draw.sh ID"""
import sys, os, json, glob, re, importlib.util, concurrent.futures as cf; STEP = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; O = H + '/pilot/'
J = lambda f: json.load(open(f)); dump = lambda o, f: json.dump(o, open(f, 'w'), indent=1, ensure_ascii=False); LN = J(O + 'lines.json'); W = {}; TH = lambda i: '/thrall-' in i
for g, part in zip(('woman', 'man'), re.split(r'^## Men$', open(H + '/../../docs/design/body-types.md').read(), flags=re.M)):
    for m in re.finditer(r'^\| \*\*(\w+)\*\*(?: \(`(\w+)`\))? \|.*\| "(.*)" \|$', part, re.M): W[g, (m.group(2) or m.group(1)).lower()] = m.group(3)
def load(name, f, *argv):
    a = sys.argv; sys.argv = ['x', *argv]; s = importlib.util.spec_from_file_location(name, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = a; return m
if STEP == 'rows':
    MOD = {i: load('ut' + i.split('/')[0].replace('-', ''), X(564) + '/unit_table.py', 'none', i.split('/')[0]) for i in LN}  # one after the other: they share modules and argv
    def one(i):
        t, r = i.split('/'); g = r.rsplit('-', 1)[0]; l = LN[i]; k = 'thrall' if TH(i) else 'merc'; U = MOD[i]; P = U.P; f = f'{X(707) if TH(i) else X(564)}/tables/{t}/rows/{g}.json'; Q = J(f); G = t.split('-')[1]
        F = [a for a in Q[0] if a not in ('kind', 'group', 'job', 'poses', 'lowerGarment')]; words = W[G, l['body']]
        base = (f'THIS JOB. One new person joins the finished table of {t.replace("-", " ")}, a grown adult, beside the finished looks of the same job. The PLAN is settled: keep the person, the archetype family, the body, every garment, the three colours and everything else it names; write it out as a finished row in the manner of THE GROUP (their form, length and plain voice, never their content). Very attractive at first sight: a striking adult face, an outfit that flatters the body. Nobody\'s twin: another face, silhouette and outfit than the group. "bodyText" opens with the body\'s own words, copied whole. "clothes" is one line of 35 to 55 words. '
                + ('"disposition" is the "for" of the plan; "name" ends in "thrall"; "clothesKind" is "worn-out", "clothingFamily" is "armored, heavy" as the plan says, "ragsCut" is ""; "restraintWeight" and "restraint" as in the plan, and restraints never stand in "clothes". ' if TH(i) else '') + ('"bulge" is "none". ' if G == 'man' else '') + f'No pose, no place, no scenery.\n\nPLAN {json.dumps(l, ensure_ascii=False)}\nBODY WORDS: {words}\nTHE GROUP\n' + '\n'.join(json.dumps({a: v for a, v in m.items() if a in F}, ensure_ascii=False) for m in Q)
                + f'\n\nReply with one JSON object on ONE line, "id" "{r}", with exactly these fields: {", ".join(F)}.')
        def ask(note=''):
            x = P.lastjson(P.ask(U.system(k), base + note, effort='medium', writes=False)[0], 1)[0]; b = [f'missing {a}' for a in F if a not in x]
            if not b: b = ['bodyText opens with the body words, whole'] * (not x['bodyText'].lower().startswith(words.lower()[:40])) + ['palette: three [name, "#rrggbb"], those of the plan'] * ([c[1].lower() for c in x['palette']] != [c.lower() for c in re.findall('#[0-9a-fA-F]{6}', l['colours'])]) + ['heightCm is a number'] * (not isinstance(x['heightCm'], int)) + ['keep the body'] * (x['body'] != l['body']) + ['keep the family'] * (x['archetypeFamily'] != l['family']) + ['"clothes" is too long: 60 words at most'] * (len(x['clothes'].split()) > 60)
            return x, b
        x, b = P.tries(ask, 'row ' + i)
        for _ in range(3):
            if b: x, b = P.tries(lambda: ask(f'\n\nYOU WROTE {json.dumps(x, ensure_ascii=False)}\nWRONG: {"; ".join(b)}. Mend only that.'), f'mend {i} {b}')
        assert not b, (i, b); return i, {'kind': k, 'group': g, 'job': Q[0]['job'], **{a: x[a] for a in F}, 'id': r}
    R = J(O + 'rows.json') if os.path.exists(O + 'rows.json') else {}; TODO = os.environ.get('ONLY', '').split() or list(LN)   # ONLY='id id': just these are written, the others stay
    with cf.ThreadPoolExecutor(4) as ex: R.update(ex.map(one, TODO))
    R = {i: R[i] for i in LN}
    dump(R, O + 'rows.json'); [print('\n' + i, x['name'], x['heightCm'], '|', x['twist'], '\n  ', x['face'], '\n  ', x['bodyText'], '\n  ', x['clothes'], '\n  ', x['kit'], '|', x.get('restraint', '')) for i, x in R.items()]
wmod = lambda t, k: load('w' + t.replace('-', '') + k, X(620) + '/write.py', t, k)
if STEP == 'splash':
    R = J(O + 'rows.json'); S = {}; MOD = {i: wmod(i.split('/')[0], 'thrall' if TH(i) else 'merc') for i in R}
    assert os.environ.get('ONLY') is None, 'the lines of pilot/splash.json were mended by hand: this would write them all anew'
    def one(i):
        r = {**R[i], 'body': R[i]['bodyText']}; m = MOD[i]; m.R[r['id']] = r; S[i] = m.run([r], m.told(m.lines()), i)[0]
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(one, R))
    dump({i: S[i] for i in R}, O + 'splash.json'); [print('\n' + R[i]['name'], '|', x['kind'], x['shape'], '|', x['pose'], '|', x['place'], '\n   out:', x['out'], '| res:', x.get('res', ''), '| kit:', x['kit'], '\n   look:', x['look'], x.get('ears', ''), '|', x['faces']) for i, x in S.items()]
if STEP == 'prompts':
    R, S = J(O + 'rows.json'), J(O + 'splash.json'); ids = list(R); os.makedirs(H + '/raw/lines', exist_ok=True); hide = lambda x: {k: v.replace('leather', 'hide') if isinstance(v, str) else v for k, v in x.items()}
    K = load('sp7', X(707) + '/splash.py', 'none'); K.H = H
    for i in ids:
        g = i.split('/')[0].split('-')[1]
        def mod(t, g=g, i=i): m = wmod(t, 'thrall' if TH(i) else 'merc'); m.M.BODY.update({b: w for (h, b), w in W.items() if h == g}); return m
        if i == 'elf-woman/bow-7': W_ = dict(W); W['woman', 'slender'] = W_['woman', 'slender'].replace('a narrow waist', 'a narrow waist, a full bust')
        K.mod = mod; K.ROW = {i: {**R[i], 'id': i}}; K.PICK = [i]; K.OUT = H + '/raw/lines/one.json'; dump([{'res': '', 'ears': '', **hide(S[i]), 'id': i}], K.OUT); K.prompts()
    # the attached picture: who it is, and that words win (art.md "Reference images and edits": say exactly what to take from it)
    REF = {'orc-man/athletics-6': ('orc', 'the green orc with the topknot'), 'westerner-man/single-weapon-7': ('hero', 'the brown-haired human man in the red cloak'), 'wolfkin-man/two-handed-heavy-9': ('wolfkin', 'the grey wolf man with the crossed straps'),
           'elf-woman/bow-7': ('elf', 'the blonde elf woman with the longbow'), 'southerner-woman/artistry-7': ('dancer', 'the dark-haired dancer in red'), 'wolfkin-man/single-weapon-7': ('title-wolfkin', 'the white-grey wolf swordsman')}; MORE = {'wolfkin-man/two-handed-heavy-9': ' His furry chest is plain, with no sign or mark on it.', 'westerner-man/single-weapon-7': ' He is a human: his ears are short and round.'}
    for i in [i for i in ids if i in ('westerner-man/single-weapon-7', 'southerner-woman/artistry-7')]:   # only these two were drawn with the picture attached and stay; everybody else by words alone, as the finished cast was (D-1103 point 4525: the woodcut pulled the style)
        f = f"{H}/prompts/{i.replace('/', '~')}.txt"; p = open(f).read(); a = 'In the right column:'; assert p.count(a) == 1; w = i.split('/')[0].endswith('woman'); hi, hs = ('her', 'her') if w else ('him', 'his')
        p = p.replace(a, f"Input image 1 shows who {'she' if w else 'he'} is: {REF[i][1]}. Draw this same {'woman' if w else 'man'}, recognisable at once: {hs} face, {'hair' if w else 'hair or fur'}, colours, build, garments and gear. Take nothing else from it: the drawing style, the pose, the place and the other people are new, as described here. {hs.capitalize()} ears are bare, with no earrings.{MORE.get(i, '')}\n{a}"); open(f, 'w').write(p)
