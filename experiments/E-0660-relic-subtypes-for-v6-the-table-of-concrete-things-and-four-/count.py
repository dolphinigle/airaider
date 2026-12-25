# Counts the table and finds doubles. Usage: count.py
import os, re, collections as C
H = os.path.dirname(os.path.abspath(__file__))
def load():
    t = k = None; R = []
    for l in open(H + '/table.txt'):
        l = l.strip()
        if l.startswith('## '): k = l[3:]
        elif l.startswith('# '): t = l[2:]
        elif l: n, d = l.split(' | '); R.append((t, k, n, d))
    return R
if __name__ == '__main__':
    R = load(); print(len(R), C.Counter(r[0] for r in R)); print('doubles', [n for n, c in C.Counter(r[2].lower() for r in R).items() if c > 1])
    goods = {f.split('.')[0].replace('-', ' ').rstrip('s') for f in os.listdir(H + '/../../v5/public/img/goods')}
    print('same name as a good', [r[2] for r in R if r[2].lower().rstrip('s') in goods]); w = C.defaultdict(list)
    for r in R:
        w[r[2].lower().split()[-1].rstrip('s')].append(r[2])
    print('same head word', {a: b for a, b in w.items() if len(b) > 1}); print('kinds', C.Counter(f'{r[0]}/{r[1]}' for r in R))
    print('longest look', max(len(r[3].split()) for r in R))
