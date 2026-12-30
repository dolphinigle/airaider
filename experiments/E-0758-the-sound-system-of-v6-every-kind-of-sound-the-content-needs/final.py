"""The answers with every name from the closed lists: load() -> {kind: {id: answer}}; python3 -B final.py writes raw/final.json"""
import glob, json, os; H = os.path.dirname(os.path.abspath(__file__)); EFF = {'work', 'gives'}; AMBS = {'waits', 'after', 'heard', 'air', 'life', 'far', 'work beside', 'leisure'}
def load():
    J = json.load(open(H + '/raw/joined.json')); O = {}; DROP = {'animal snoring'}  # one thing wanted it
    def f(x):
        for k, v in list(x.items()):
            if k == 'skills': [f(y) for y in v]
            elif k in EFF | AMBS:
                t = J['sounds' if k in EFF else 'ambience']; o = [t[y[5:]] if y.startswith('new: ') else y if y not in DROP else '' for y in (v if isinstance(v, list) else [v])]; x[k] = list(dict.fromkeys(y for y in o if y)) if isinstance(v, list) else o[0]
        if 'work' in x and not x['work']: x['work loud' if 'work loud' in x else 'loud'] = ''
        return x
    for p in glob.glob(H + '/raw/pass/*/*.json'):
        for x in json.load(open(p)): O.setdefault(p.split('/')[-2], {})[x.pop('id')] = f(x)
    return O
if __name__ == '__main__': O = load(); json.dump(O, open(H + '/raw/final.json', 'w'), ensure_ascii=False); print({k: len(v) for k, v in O.items()})
