"""list.json + page.html + the sounds we have -> raw/page/.  python3 page.py"""
import json, re, pathlib, shutil
H = pathlib.Path(__file__).resolve().parent; O = H / 'raw/page'; O.mkdir(exist_ok=True)
C = json.loads((H / 'raw/clips.json').read_text()); L = json.loads((H / 'list.json').read_text()); bad = set()
def play(now):  # "swing-blade, land-blade", "cover-burst-iron / -wood", "step-<ground>" -> names that have a clip
    out, last = [], ''
    for x in re.split(r'[,/]| then | and ', now):
        x = x.strip().split(' ')[0].strip('()')
        if x.startswith('-') and last: x = last.rsplit('-', 1)[0] + x
        if '<' in x: out += [k for k in C if re.fullmatch(re.sub(r'<[^>]+>', '[a-z-]+', x), k)]
        elif x in C: out.append(x)
        elif x: bad.add(x)
        last = x or last
    return list(dict.fromkeys(out))
for r in L: r['play'] = play(r['now'])
GAPS = json.loads((H / 'gaps.json').read_text()); f = lambda v: json.dumps(v, ensure_ascii=False).replace('</', '<\\/')
S = [{k: r[k] for k in ('ch', 'where', 'moment', 'sound', 'status', 'now', 'note', 'play')} for r in L]
(O / 'index.html').write_text((H / 'page.html').read_text().replace('/*LIST*/[]', f(S)).replace('/*GAPS*/[]', f(GAPS['gaps'])).replace('/*BUILD*/[]', f(GAPS['build'])))
used = {p for r in L for p in r['play']}; (O / 'clips.json').write_text(json.dumps({k: C[k] for k in used}))
print(len(L), 'rows', len(used), 'sounds on the page', 'no clip:', sorted(bad)); print('never used:', sorted(set(C) - used)); print('planned without a clip:', [(r['id'], r['now'], r['moment'][:50]) for r in L if r['status'] == 'planned' and not r['play']])
