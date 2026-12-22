"""The variety read of the armour pass (pts 1928, 1934), after all nine tables of a gender are done.
  python3 armour_read.py GEN read        -> tables/armour-GEN.json: repeats across races and armour that hangs open (one Opus low call)
  python3 armour_read.py GEN fix RACE    -> that race's flagged outfits written again (one Opus medium call a kind)
  python3 armour_read.py GEN count       -> code's counts only: kinds of armour, armoured looks a job, schemes under 35 in a table
Only outfits this pass wrote are changed; the approved tables and drawn looks never are."""
import glob, json, os, re, sys
from collections import Counter, defaultdict
GEN, CMD, *A = sys.argv[1:]; sys.argv = ['unit_table.py', '', f'{A[0] if CMD == "fix" else "elf"}-{GEN}']; import unit_table as U
H = U.HERE + '/tables'; OUT = f'{H}/armour-{GEN}.json'; DONE = {'wolfkin-man', 'elf-woman'}; R, NEW, ANY = {}, set(), set()  # NEW: written by this pass; ANY: every armoured look not approved or drawn
for f in sorted(glob.glob(f'{H}/*-{GEN}/rows/*.json')):
    t = f.split('/')[-3]
    for x in json.load(open(f)):
        if x['clothingFamily'].startswith('armored'): R[f'{t.split("-")[0]}/{x["id"]}'] = x
for f in glob.glob(f'{H}/*-{GEN}/armour-*.json'):
    t = f.split('/')[-2]; dr = {os.path.basename(g)[:-4] for g in glob.glob(f'{H}/{t}/*/prompts*/*.txt')} | {k + '-1' for q, k in U.KEEP if q == t}
    if t not in DONE: ANY |= {f'{t.split("-")[0]}/{x["id"]}' for x in json.load(open(f)) if x['id'] not in dr}
    if t not in DONE: NEW |= {f'{t.split("-")[0]}/{x["id"]}' for x in json.load(open(f)) if x['rewritten'] and x['id'] not in dr}
NEW &= set(R); ANY &= set(R)
def count():
    k = lambda x: next((n for n, p in (('full plate', 'full plate|full suit'), ('mail', r'\bmail\b|hauberk'), ('scale or lamellar', r'\bscales?\b|lamellar|laced'), ('brigandine', 'brigandine'), ('padded', 'gambeson|arming|padded|quilted'), ('breastplate, half-plate', 'half-plate|breastplate|plate|segment'), ('leather', 'leather|hide|studded|cuirass')) if re.search(p, x['clothingSubtype'], re.I)), 'other')
    print(len(R), 'armoured,', len(NEW), 'new and open to change;', dict(Counter(k(x) for x in R.values())), '| new:', dict(Counter(k(R[i]) for i in NEW)))
    print('first words of the new:', Counter(re.split(r'[,:]', R[i]['clothingSubtype'])[0].strip().lower() for i in NEW).most_common(14))
if CMD == 'count': count()
elif CMD == 'read':
    count(); line = lambda i, x: f'{i}{" *" if i in NEW else ""} | {x["name"]} | {x["body"]} | {x["clothingFamily"]}: {x["clothingSubtype"]} | {x["clothes"]}' + (f' | restraint: {x["restraint"]}' if x.get('restraint') else '')
    sysm = 'You check the armoured outfits of a fantasy mercenary game: nine races of one gender, every look a collectible character that a player sees side by side. You read every outfit against all the others.'
    msg = ('The new outfits are marked *.\n' + '\n'.join(line(i, x) for i, x in sorted(R.items(), key=lambda y: (y[1]['clothingSubtype'][:12].lower(), y[0]))) + '\n\nReport "repeat" and "restraint" for the outfits marked * only, and "open" for any:\n'
           '- "repeat": a player would say "that is the same armour again": the same make in the same cut and silhouette with the same idea, whatever its colour. Two suits of full plate or two mail shirts are no repeat when shape, trim and idea differ. Name the one it repeats; of a new pair report the weaker one only.\n'
           '- "open": it would not read as armour at the first look: the chest or belly is bare or hangs open, or it is an ordinary coat or dress with a few plates. Bare arms, thighs, shoulders and a small opening at the collar or cleavage are fine.\n'
           '- "restraint": a restraint line that names clothes the outfit does not have.\nWhen in doubt, leave it out.\n\nReply with one JSON object each, on ONE line: {"id", "what", "like": the id it repeats or "", "why": up to 20 words}. Then one last line: END')
    def go():
        txt, tok = U.ask(sysm, msg, effort='low'); assert 'END' in txt[-200:], 'no END'; return [x for x in U.P_lines(txt) if x.get('id') in (ANY if x.get('what') == 'open' else NEW)]
    F = U.tries(go, 'armour read ' + GEN); json.dump(F, open(OUT, 'w'), indent=1, ensure_ascii=False); print(Counter(x['what'] for x in F), Counter(x['id'].split('/')[0] for x in F)); [print(x['id'], x['what'], x['like'], '|', x['why']) for x in F]
else:
    race = A[0]; N = defaultdict(list)
    for x in json.load(open(OUT)):
        if x['id'].startswith(race + '/'): N[x['id'].split('/')[1]].append(x)
    for kind in ('merc', 'thrall'):
        T_ = U.rows(kind); by = {x['id']: x for x in T_}; ids = [i for i in N if i in by]
        if not ids: continue
        say = lambda n: '; '.join(f'{x["what"]}: {x["why"]}' + (f' (repeats {x["like"]}: {R[x["like"]]["clothes"]})' if x.get('like') in R else '') for x in n)
        msg = ('THE ARMOUR OF ALL NINE RACES:\n' + '\n'.join(f'{i} | {x["clothingSubtype"]} | {x["clothes"][:230]}' for i, x in R.items()) + '\n\nTHESE OUTFITS NEED A NEW VERSION. Write each a new armour outfit in the same clothing family that suits who the person is: another make, cut, silhouette and idea than any above, plain and recognisable. '
               'Metal or leather covers the chest and the belly and is shut. Keep the person, body, bulge, what is carried and the colour scheme. Where only the restraint line is wrong, keep the clothes and mend that line. Nothing hangs over the lower garment of a large bulge.\n'
               + '\n'.join(json.dumps(by[i], ensure_ascii=False) + '\n  problem: ' + say(N[i]) for i in ids) + '\n\nReply with one JSON object per person, each on ONE line: {"id", "clothes", "clothingSubtype", "palette", and "lowerGarment", "restraint" where the person has them}.')
        def go():
            r = U.P.lastjson(U.ask(U.system(kind), msg, effort='medium')[0], len(ids)); assert {x['id'] for x in r} == set(ids)
            for x in r: assert by[x['id']].get('bulge') != 'large' or x.get('lowerGarment') and x['lowerGarment'] in x['clothes'], x['id'] + ' lowerGarment'
            return r
        p = f'{H}/{race}-{GEN}/armour-{kind}.json'; log = json.load(open(p)); lg = {x['id']: x for x in log}
        for x in U.tries(go, f'fix {race} {kind} {len(ids)}'):
            o = by[x['id']]; new = {k: x[k] for k in ('clothes', 'clothingSubtype', 'palette', 'lowerGarment', 'restraint') if x.get(k) and k in o}; o.update(new); lg[x['id']]['after'].update(new); lg[x['id']]['rewritten'] |= 'clothes' in new and new['clothes'] != lg[x['id']]['before']['clothes']; print(x['id'], '|', o['clothingSubtype'], '|', o['clothes'][:200])
        U.save(T_); json.dump(log, open(p, 'w'), indent=1, ensure_ascii=False)
