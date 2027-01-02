"""python3 build.py: the accepted rows of tables/{adverts,news,large}.txt that are not yet on a sheet go to the end of adverts.txt and large.txt as new sheets (nine adverts, nine news, four large), mixed so that no sheet has one theme. A row is known by its line. tables/drop.txt: lines left out."""
import random, re
read = lambda f: [[c.strip() for c in l.split('|')] for l in open(f) if l.strip() and l[0] != '#']
drop = {l.strip() for l in open('tables/drop.txt') if l.strip()}
old = read('adverts.txt'); lines = {r[1] for r in old}; ids = {r[0] for r in old} | {r[0] for r in read('large.txt')}; names = {r[1] for r in read('large.txt')}
small = set('a an the of for to in on at by with and or is are was it its that my your you we i from as into no not one than too with out off up'.split())
def key(t, pre=''):
    w = [x for x in re.sub(r"[^a-z0-9 ]", '', t.lower().replace('-', ' ')).split() if x not in small] or ['thing']
    for n in range(1 if pre else 2, 9):
        k = pre + ''.join(w[:n]) + ('' if n <= len(w) else str(n))
        if k not in ids: ids.add(k); return k
def add(file, table, have, per, head, kind='', pre=''):
    rows = [r for r in read(f'tables/{table}.txt') if r[0] not in have and r[0] not in drop]; random.Random(735).shuffle(rows)
    n = max([int(x) for x in re.findall(rf'^## {head}(\d+)', open(file).read(), re.M)] or [0 if head == 'newyear' else 3]) ; out = ''; full = len(rows) // per * per
    for i in range(0, full, per):
        n += 1; out += f'## {head}{n}\n' + ''.join(f'{key(r[0], pre)} | {r[0]} | {r[1]}{kind}\n' for r in rows[i:i + per])
    open(file, 'a').write(out); print(table, full, 'rows on', full // per, 'sheets, up to', f'{head}{n};', len(rows) - full, 'left over')
if __name__ == '__main__': add('adverts.txt', 'adverts', lines, 9, 'sheet'); add('adverts.txt', 'news', lines, 9, 'news', ' | news', 'n-'); add('large.txt', 'large', names, 4, 'sheet', '', 'l-'); add('adverts.txt', 'newyear', lines, 9, 'newyear', ' | newyear', 'y-')
