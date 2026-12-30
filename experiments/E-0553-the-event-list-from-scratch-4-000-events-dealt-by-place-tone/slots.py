"""When each event comes (D-1103 point 3433; docs/design/events.md "When an event comes"): every row of the final list gets "slot": must | queued | random | minor. put_in() is called last by finalize.py; python3 slots.py = the counts"""
import collections, json
import family_events
MUST = {'Raiders are coming', 'The raid hit us', 'A faction comes to collect', 'A captive or thrall escapes'}
QUEUED = {*family_events.ROW.values(), 'A building opens', 'The Embassy opens', 'A faction does something for us for the first time', 'A faction may start raiding us', 'Something is brewing between two factions', 'Two factions start a conflict or an alliance', 'A conflict or an alliance ends', 'The first time somebody earns an epithet'}
def slot(e, f): return 'queued' if f == 'fame' else 'minor' if e['kind'] == 'small' else 'must' if e['row'] in MUST else 'queued' if e['row'] in QUEUED else 'random'
def put_in():
    n = collections.Counter(); seen = set()
    for f in ('four', 'one', 'fame'):
        p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p)]
        for e in L: e['slot'] = slot(e, f); n[e['slot']] += 1; seen.add(e.get('row')); assert f == 'fame' or e['kind'] != 'big' or e['slot'] != 'random', e['row']
        open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
    assert MUST | QUEUED <= seen; print('slots:', dict(n))
if __name__ == '__main__': put_in()
