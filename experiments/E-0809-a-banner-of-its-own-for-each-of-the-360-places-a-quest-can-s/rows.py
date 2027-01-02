"""E-0809: rows.py: every drawn place's row in the form of assets v6/quest-ui/titles.json, key place/<place> -> raw/titles-places.json. Corrections of single places: fixes.json (see moves.py)."""
import json, os; import moves as V; from table import rows
def all_rows():
    R, *_ = rows(); n = {}; F = json.load(open(V.here + '/fixes.json')) if os.path.exists(V.here + '/fixes.json') else {}; out = {}
    for r in R:
        turn = n.get(r['kind'], 0); n[r['kind']] = turn + 1
        if os.path.exists(f"{V.CUT}{r['id']}-1.webp"): out['place/' + r['id']] = {'plate': 'place/' + r['kind'], **V.build(r, None, F.get(r['id']), turn)}
    return out
if __name__ == '__main__': Q = all_rows(); json.dump(Q, open(V.here + '/raw/titles-places.json', 'w'), separators=(',', ':')); print(len(Q), 'rows,', round(os.path.getsize(V.here + '/raw/titles-places.json') / len(Q)), 'bytes a row')
