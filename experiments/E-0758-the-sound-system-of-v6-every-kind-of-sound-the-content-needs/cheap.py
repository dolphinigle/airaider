"""Does the sounds question hold on a cheap writer, as in the game (gpt-6-luna; Haiku and Sonnet stand in)? The ten people of raw/ten.json: (1) poses and sounds in one answer, first try, nothing asked again; (2) Opus's own sentences, only the sounds (alone()). python3 -B cheap.py -> raw/cheap.json"""
import sys, os, json, glob, time, concurrent.futures as cf; H = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['x']; sys.path.insert(0, glob.glob(H + '/../E-0646-*')[0]); import table as t; PS = t.PS
R = json.load(open(H + '/raw/ten.json')); SYS = t.HEAD + t.read('art.md') + '\n\n' + PS.PART
def job(z):
    m, r, k = z; s = r['id']; a = time.time(); o = dict(model=m, id=s, name=r['name'], kind=k)
    try:
        if k == 'both':
            msg = t.row(s, ideas={c: r['ideas'][c] for c in t.C}) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in t.F) + ', "sounds"}.'
            x = t.P.ask(SYS, msg, effort='low', writes=False, model=m)[0]; o['raw'] = x; q = json.loads(x[x.index('{'):x.rindex('}') + 1]); o['poses'] = {f: q.get(f) for f in t.LINES}; o['pose faults'] = t.check(q, t.F); snd = q.get('sounds') or {}
        else:
            q = r['art']; msg = f"{r['out']}. Carries {r['kit']}\n" + '\n'.join(f'{n}: {q[c]}' for c, n in (('windup', 'wind-up'), ('attack', 'attack'), ('a', 'work, first picture'), ('b', 'work, second picture'), ('leisure', 'leisure')))
            x = t.P.ask(PS.ALONE, msg, effort='low', writes=False, model=m)[0]; o['raw'] = x; snd = json.loads(x[x.index('{'):x.rindex('}') + 1]); snd = snd.get('sounds', snd); o['opus'] = q['sounds']
        o['missing'] = sorted(PS.FIELDS - set(snd)); o['sounds'], o['mended'] = PS.check(snd, t.skill(t.get(s)[0]))
    except Exception as e: o['error'] = repr(e)[:300]
    o['s'] = round(time.time() - a); return o
with cf.ThreadPoolExecutor(5) as X: O = list(X.map(job, [(m, r, k) for m in ('haiku', 'sonnet') for r in R for k in ('both', 'alone')]))
json.dump(O, open(H + '/raw/cheap.json', 'w'), ensure_ascii=False, indent=1)
for o in O:
    if o['kind'] == 'both': print('\n', o['model'], o['name'], o['s'], 's', o.get('error', ''), 'missing', o.get('missing'), 'mended', o.get('mended'), 'pose faults', o.get('pose faults')); o.get('poses') and print('   ', o['poses']['attack'], '|', o['poses']['b'], '|', o['poses']['leisure'], '\n   ', json.dumps(o['sounds']))
    else: print('   alone', o['s'], 's', o.get('error', ''), o.get('missing'), o.get('mended'), '\n      ', json.dumps(o.get('sounds')), '\n  opus ', json.dumps(o.get('opus')))
