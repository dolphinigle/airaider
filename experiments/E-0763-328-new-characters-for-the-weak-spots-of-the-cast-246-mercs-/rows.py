"""The approved lines written out as full rows, in the manner of the finished tables (as draw_pilot.py did for the four).
  python3 -B rows.py TABLE     -> rows/TABLE.json {id: row}; goes on where it stopped.   python3 -B rows.py check   -> every row against its line
Bulge is "none" everywhere: the designer does that part."""
import sys, os, json, glob, re, importlib.util, collections as C, concurrent.futures as cf; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]
J = lambda f: json.load(open(f)); TH = lambda i: i.startswith('thrall-'); W = {}; os.makedirs(H + '/rows', exist_ok=True)
for g, part in zip(('woman', 'man'), re.split(r'^## Men$', open(H + '/../../docs/design/body-types.md').read(), flags=re.M)):
    for m in re.finditer(r'^\| \*\*(\w+)\*\*(?: \(`(\w+)`\))? \|.*\| "(.*)" \|$', part, re.M): W[g, (m.group(2) or m.group(1)).lower()] = m.group(3)
LONG = {'clothes': 60, 'face': 50, 'kit': 22, 'bodyText': 48, 'restraint': 46}
HI = {'elf-man': (165, 195), 'elf-woman': (160, 185), 'orc-man': (170, 200), 'orc-woman': (165, 190), 'catkin-man': (165, 195), 'catkin-woman': (155, 180), 'wolfkin-man': (170, 198), 'wolfkin-woman': (155, 180), 'dragonkin-man': (170, 200), 'dragonkin-woman': (165, 185)}
HER = {'northerner': 'nordic slavic', 'westerner': 'european roman', 'easterner': 'japanese chinese korean', 'southerner': 'desert beach tribal indian mediterranean'}
BADW = r'\b(petite|child\w*|teen\w*|kids?|boyish|girlish|cubs?|kittens?|pupp(?:y|ies)|hatchlings?|fledglings?|baby|slaves?|latex|denim|zipper\w*|tank top|gag\w*|bondage|school\w*|doll\w*)\b'
def bads(t, l, x):
    """what words can show: the row still is its line, and keeps the rules of unit-art.md"""
    r, g = t.split('-'); b = []; th = TH(l['id']); kind = l['clothing'].split(':')[0].strip(); words = W[g, l['body']]; low = lambda s: re.sub(r'\s+', ' ', str(s or '').lower())
    if not low(x['bodyText']).startswith(words.lower()[:40]): b.append('bodyText opens with the BODY WORDS, copied whole')
    if [c[1].lower() for c in x['palette']] != [c.lower() for c in re.findall('#[0-9a-fA-F]{6}', l['colours'])]: b.append('palette: the three [name, "#rrggbb"] of the plan, in its order')
    if not isinstance(x['heightCm'], int): b.append('heightCm is a number')
    else: lo, hi = HI.get(t, (165, 190) if g == 'man' else (155, 180)); b += [f'heightCm between {lo} and {hi}'] * (not lo <= x['heightCm'] <= hi)
    if x['body'] != l['body'] or x['archetypeFamily'] != l['family']: b.append('body and archetypeFamily are the plan\'s own words')
    b += [f'"{k}" has {n} words: {m} at most, drop the smallest details' for k, m in LONG.items() if (n := len(str(x.get(k) or '').split())) > m]
    if m := re.search(BADW, ' '.join(str(v) for k, v in x.items() if k != 'job'), re.I): b.append(f'the word "{m[0]}"')
    if 'armored' in kind and re.search(r'\bopen (over|at the chest|on|to the)|hangs? open|unbuckled|bare (belly|midriff|chest|stomach)', x['clothes'], re.I): b.append('armour is closed over chest and belly')
    if r in HER and (low(x.get('heritage')) not in HER[r].split() or not re.search(low(x.get('heritage')), low(x['name'] + x['face']))): b.append(f'heritage is one of: {HER[r]}; name and face say it')
    if r == 'elf' and not re.search(r'\bears?\b|eared', x['face']): b.append('the face names the pointed ears')
    if g == 'woman' and r in ('wolfkin', 'catkin', 'dragonkin') and (not re.search('horn' if r == 'dragonkin' else r'\bears?\b', x['face']) or 'tail' not in x['face'] + x['bodyText']): b.append('ears or horns in the face, the tail in face or bodyText')
    if th:
        a, _, c = kind.partition(', '); wt = l['restraint'].split(':')[0].strip()
        if x['clothesKind'] != a or (x.get('ragsCut') if a == 'rags' else x.get('clothingFamily')) != c: b.append(f'clothesKind "{a}", {"ragsCut" if a == "rags" else "clothingFamily"} "{c}"')
        if x['disposition'] != l['for'] or x['restraintWeight'] != wt: b.append(f'disposition "{l["for"]}", restraintWeight "{wt}"')
        if (wt == 'none') != (x['restraint'] == 'none'): b.append('restraint is "none" only when the plan says none')
        if re.search('leather', x['restraint'], re.I): b.append('no "leather" in the restraint: rawhide or rough hide')
        if not x['name'].endswith('thrall'): b.append('the name ends in "thrall"')
    elif x['clothingFamily'] != kind: b.append(f'clothingFamily "{kind}"')
    return b
def main(t):
    a = sys.argv; sys.argv = ['x', 'none', t]; s = importlib.util.spec_from_file_location('ut', X(564) + '/unit_table.py'); U = importlib.util.module_from_spec(s); s.loader.exec_module(U); sys.argv = a; P = U.P
    sys.path.insert(0, H + '/../../tools/look-likes'); import likes as L; G = L.groups(); g = t.split('-')[1]; LN = J(f'{H}/tables/{t}.json'); f = f'{H}/rows/{t}.json'; pil = {k.split('/')[1]: v for k, v in J(H + '/pilot/rows.json').items() if k.startswith(t + '/')}; R = J(f) if os.path.exists(f) else pil
    full = lambda j: {'thrall-natural-weapons': 'thrall-melee-natural-or-beast'}.get(j, j); jobof = lambda i: i.rsplit('-', 1)[0]
    def mates(i):   # the group's finished looks; where a thrall style has none here, the same style elsewhere
        k = full(jobof(i)); q = [r for _, r in G.get(f'{t}/{k}', []) if r['kind'] == ('thrall' if TH(i) else 'merc')]; return q or [r for kk, v in G.items() if kk.endswith('/' + k) and kk.split('/')[0].endswith(g) for _, r in v][:2]
    def one(ids):
        k = 'thrall' if TH(ids[0]) else 'merc'; M = {i: mates(i) for i in ids}; ref = [r for i in ids for r in M[i]]; full_ = [r for r in ref if k == 'merc' or 'ragsCut' in r] or [r for v in G.values() for i, r in v if r['kind'] == 'thrall' and 'ragsCut' in r and f'/{t}' or 0][:1]; drop = ('kind', 'group', 'job', 'poses', 'lowerGarment', 'wings', 'tail')
        F = [a for a in full_[0] if a not in drop]; F += [a for a in (('heritage', 'skin', 'dress') if t.split('-')[0] in HER else ()) + (('bodyHair',) if t == 'northerner-man' else ()) if a not in F]; F = [a for a in F if (a != 'bodyHair' or t == 'northerner-man') and (a not in ('heritage', 'skin', 'dress') or t.split('-')[0] in HER)] + (['bulge'] if g == 'man' and 'bulge' not in full_[0] else [])
        base = (f'THIS JOB. {len(ids)} new people join the finished table of {t.replace("-", " ")}, all grown adults, each beside the finished looks of the same job. The designer has approved who they are: every PLAN is settled. Keep the person, the archetype family, the body, every garment, the three colours, the weapon or tool and everything else it names; write each out as a finished row in the manner of its GROUP (their form, length and plain voice, never their content). Very attractive at first sight: a striking adult face, an outfit that flatters the body. Nobody\'s twin: another face, silhouette and outfit than the group and than each other. '
                '"twist" is the plan\'s "who". "bodyText" opens with the BODY WORDS, copied whole, then the skin, fur or scales in a few words. "clothes" is one line of 35 to 55 words, "face" 30 to 45, "kit" 8 to 18. "mark" as "<kind>: a few words" or "" when the plan has "-". "palette" is the plan\'s three colours as [name, "#rrggbb"]. The end of "look" in a plan may give body hair and the style of dress. '
                + ('"disposition" is the "for" of the plan; "name" ends in "thrall"; "clothesKind" is "rags" (then "ragsCut" is the cut, and clothingFamily and clothingSubtype are "") or "worn-out" (then "clothingFamily" exactly as after "worn-out, " in the plan, and "ragsCut" is ""); "restraintWeight" is the first word or words of the plan\'s restraint, "restraint" one sentence or "none", never standing in "clothes"; "before" and "keepsake" from the plan ("" for "-"). ' if k == 'thrall' else '"clothingFamily" is exactly what stands before the colon in the plan\'s clothing, "clothingSubtype" two to six words. ')
                + '"work": the same skill word before the colon as the group uses for a trade, then what this one does, in 6 to 16 plain words; a fighter\'s trade follows from the person, not from the weapon. ' + ('"bulge" is "none". ' if g == 'man' else '') + 'No pose, no place, no scenery.\n\n'
                + '\n\n'.join(f'PLAN {json.dumps(LN[i], ensure_ascii=False)}\nBODY WORDS: {W[g, LN[i]["body"]]}\nGROUP\n' + '\n'.join(json.dumps({a: v for a, v in m.items() if a not in drop}, ensure_ascii=False) for m in M[i]) for i in ids))
        def call(ii, note=''):
            r = P.lastjson(P.ask(U.system(k), base + note + f'\n\nReply with one JSON object per person, only {", ".join(ii)}, in this order, each on ONE line, with exactly these fields: {", ".join(F)}.', effort='medium', writes=False)[0], len(ii))
            for x in r:
                x['id'] = str(x['id']).split('/')[-1]; x['mark'] = '' if x.get('mark') in (None, '-') else x['mark']
                if k == 'thrall': x['keepsake'] = '' if x.get('keepsake') in (None, '-') else x['keepsake']
            assert [x['id'] for x in r] == ii and all(set(F) <= set(x) for x in r), [(x['id'], set(F) - set(x)) for x in r]; return {x['id']: x for x in r}
        o = P.tries(lambda: call(ids), f'{t} {ids[0]} +{len(ids) - 1}')
        for _ in range(3):
            e = {i: b for i in ids if (b := bads(t, LN[i], o[i]))}
            if not e: break
            o |= P.tries(lambda: call(list(e), '\n\nYOU WROTE:\n' + '\n'.join(json.dumps(o[i], ensure_ascii=False) + '\n  wrong: ' + '; '.join(b) for i, b in e.items()) + '\n\nMend only what is wrong.'), f'mend {t} {e}')
        e = {i: b for i in ids if (b := bads(t, LN[i], o[i]))}
        if e: print('  STILL', t, e, flush=True)
        return {i: {'kind': k, 'group': jobof(i), 'job': M[i][0]['job'], **{a: ('none' if a == 'bulge' else o[i][a]) for a in F}} for i in ids}
    todo = [i for i in LN if i not in R]; B = [q[a:a + 4] for q in ([i for i in todo if not TH(i)], [i for i in todo if TH(i)]) for a in range(0, len(q), 4)]; print(t, len(todo), 'to write,', len(B), 'calls', flush=True)
    with cf.ThreadPoolExecutor(3) as ex:
        for u in cf.as_completed([ex.submit(one, b) for b in B]): R |= u.result(); json.dump({i: R[i] for i in LN if i in R}, open(f, 'w'), indent=1, ensure_ascii=False)
    print(t, len(R), 'of', len(LN), flush=True)
def final():
    """the last reader (unit-art.md, section 9): every row in full, for fields that contradict each other or leave the approved line -> raw/final.json"""
    a = sys.argv; sys.argv = ['x', 'none', 'elf-man']; s = importlib.util.spec_from_file_location('ut', X(564) + '/unit_table.py'); U = importlib.util.module_from_spec(s); s.loader.exec_module(U); sys.argv = a; Q = []
    for f in sorted(glob.glob(H + '/rows/*.json')):
        t = os.path.basename(f)[:-5]; LN = J(f'{H}/tables/{t}.json'); R = list(J(f).items()); Q += [(t, [(i, LN[i], x) for i, x in R[n:n + 12]]) for n in range(0, len(R), 12)]
    S = 'You are the last reader of a character table for a fantasy mercenary game, before the pictures are drawn. Each entry has the approved LINE and the finished ROW. Name only real faults: a garment, colour, body, hair, weapon, restraint or old life in the row that differs from the line; two fields of a row that contradict each other (a bare chest under a closed collar, hands full of three things, a scar in one field and smooth skin in another); clothes that would leave a woman uncovered at the breast or hips, or armour that is open; something that cannot be drawn or is from modern times; anybody who could seem under eighteen; the holy signs of a real religion. A small rewording is no fault.'
    def one(q):
        t, L = q; m = '\n\n'.join(f'LINE {json.dumps(l, ensure_ascii=False)}\nROW {json.dumps(x, ensure_ascii=False)}' for _, l, x in L) + '\n\nOne JSON object per fault, each on ONE line: {"id", "field", "fault": under 25 words, "fix": the whole field rewritten}. Then one last line: END'
        def go(): r, _ = U.P.ask(S, m, effort='low', writes=False); assert 'END' in r[-200:]; return [y | {'table': t} for y in U.P_lines(r) if y.get('id') in {i for i, _, _ in L}]
        return U.P.tries(go, f'final {t} {len(L)}')
    with cf.ThreadPoolExecutor(5) as ex: F = [y for r in ex.map(one, Q) for y in r]
    json.dump(F, open(H + '/raw/final.json', 'w'), indent=1, ensure_ascii=False); [print(y['table'], y['id'], y['field'], '|', y['fault'], '\n     ->', str(y.get('fix'))[:260]) for y in F]
def check():
    n = 0; nm = C.Counter()
    for f in sorted(glob.glob(H + '/tables/*-*man.json')):
        t = os.path.basename(f)[:-5]; LN = J(f); R = J(f'{H}/rows/{t}.json') if os.path.exists(f'{H}/rows/{t}.json') else {}; n += len(R); nm.update(x['name'] for x in R.values()); print(t, len(R), 'of', len(LN), *(f'\n  {i}: {"; ".join(b)}' for i, x in R.items() if (b := bads(t, LN[i], x))))
    print(n, 'rows; one name twice:', [k for k, v in nm.items() if v > 1])
if __name__ == '__main__': {'check': check, 'final': final}.get(sys.argv[1], lambda: main(sys.argv[1]))()
