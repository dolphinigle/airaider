"""Every named person of every story has a sprite pose (D-1103 point 4080): called last by finalize.py; python3 poses.py = check only."""
import json, re
P = set('idle talk walk work leisure rest sad celebrate attack angry surprised'.split())
FILL = {'warm/h03/3-3': 'work', 'warm/h03/3-4': 'walk', 'warm/h03/6-4': 'work', 'warm/h03/10-1': 'idle', 'warm/h03/20-1': 'celebrate', 'warm/h03/24-4': 'work', 'warm/h21/6-2': 'surprised', 'warm/h21/9-2': 'walk', 'warm/h21/15-2': 'talk'}  # {B}, by hand
def put_in(write=True):
    bad = []; n = 0; k = 0
    for f in ('four', 'one', 'fame'):
        p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p)]
        for e in L:
            for c in e.get('cards') or [e]:
                s = c.setdefault('sprites', {}); n += 1; q = FILL.get(f"{e.get('src')}-{c.get('v')}")
                if q and 'B' not in s: s['B'] = q; k += 1
                if set(re.findall(r'\{([AB])\}', c['text'])) - set(s) or set(s.values()) - P: bad.append((e['id'], c['title'], s))
        if write: open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L)
    print(n, 'stories,', k, 'poses filled, without a pose:', bad); assert not bad, 'a named person without a sprite pose'
if __name__ == '__main__': put_in(False)
