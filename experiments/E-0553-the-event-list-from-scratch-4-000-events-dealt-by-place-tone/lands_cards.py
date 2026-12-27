"""The four stories of the land and region events (lands.py, regions.py), by the full run's own writer and checks (six.cards, six_check.py), a few events at a time.
EVD=table/run/ RUN=1 python3 lands_cards.py NAME l01:10,34 l02:4 -> table/run/NAME-deal, -plan, -raw, -cards, -events, -log. The events are numbered anew from 1; `of` says which they are."""
import json, os, sys
import lands as L
rd = L.rd; D = 'table/run/'
def main(name, *picks):
    import full, six, six_check, four_check as K, regions as G  # regions.py sets lands' tables to the factions; the lands' own are read again below
    import importlib.util; sp = importlib.util.spec_from_file_location('lands_own', 'lands.py'); A = importlib.util.module_from_spec(sp); sp.loader.exec_module(A)
    S, P = [], []
    for x in picks:
        t, ns = x.split(':'); s0 = {s['n']: s for s in json.load(open(f'{D}{t}-deal.json'))}; p0 = {p['n']: p for p in rd(f'{D}{t}-final.jsonl')}
        for n in map(int, ns.split(',')): k = len(S) + 1; S.append({**s0[n], 'n': k, 'of': f'{t}/{n}', 'pick': '', 'star': p0[n]['star'], 'side': p0[n]['side']}); P.append({**p0[n], 'n': k})
    lore = ''
    if a := [s for s in S if s['of'][:3] == 'l01']: lore += A.LORE(a).split('\n\nWhat a player may expect')[0] + '\nNo young animals, no children, and nobody and nothing we could be fond of dies. Other people in a story are named by what they are (a trapper, two pilgrims), never by their people. The trigger is only the land, and the season where it names one: a story of an event without a season has no snow, no harvest and no blossom.'
    if b := [s for s in S if s['of'][:3] == 'l02']: lore += G.lore(b).split('\n\nThe mix, as a guide')[0] + '\nThe peoples are never a joke: they are neighbours, with good reasons for what they do. No young animals, no children, and nobody and nothing we could be fond of dies.'
    json.dump(S, open(f'{D}{name}-deal.json', 'w'), ensure_ascii=False, indent=0); open(f'{D}{name}-plan.jsonl', 'w').write(''.join(json.dumps(p, ensure_ascii=False) + '\n' for p in P))
    full.before = lambda n: (A.before(n) if a else '') + (G.before(n) if b else ''); six.WHAT = six_check.WHAT = six.WHAT + lore
    for m in (six, six_check, K, full):
        if hasattr(m, 'before'): m.before = full.before
    if not os.path.exists(f'{D}{name}-raw.jsonl'): six.run(name, max(1, len(S) // 5))
    K.run(name, 2)
if __name__ == '__main__': main(*sys.argv[1:])
