"""python3 export.py: every advert, small news and large picture of adverts.txt and large.txt into the game: assets v6/newspaper/<id>.webp and newspaper.json (id, kind, line, picture; a large picture has no line). Only after the designer accepted them: rows still open go in WAIT. Then commit and push in the assets repo."""
import json, os, shutil, make, large
WAIT = {l.split('|')[0].strip() for l in open('tables/bad.txt')} # drawn badly: they stay out
A = os.path.realpath('../../v6/newspaper') if os.path.isdir('../../v6/newspaper') else '/mnt/work/airaider/assets/v6/newspaper'
rows = [(k, make.kind(k), make.T[k][0], f'raw/ink/{k}.webp') for k in make.K] + [(k, 'large', '', f'raw/large/{k}.webp') for k in large.T]
rows = [r for r in rows if r[0] not in WAIT]; ids = [r[0] for r in rows]; assert len(set(ids)) == len(ids), 'an id is used twice'
gone = [r[3] for r in rows if not os.path.exists(r[3])]; assert not gone, f'not drawn: {gone}'
for k, _, _, f in rows: shutil.copyfile(f, f'{A}/{k}.webp')
year = lambda r: r[1] == 'newyear' # a list of their own: only the paper of a year's first week shows them (D-1103 point 4820)
for name, some in (('newspaper', [r for r in rows if not year(r)]), ('new-year', [r for r in rows if year(r)])):
    json.dump([dict(id=k, kind='advert' if n == 'newyear' else n, line=l, picture=f'{k}.webp') for k, n, l, _ in some], open(f'{A}/{name}.json', 'w'), indent=1, ensure_ascii=False)
print({n: sum(r[1] == n for r in rows) for n in ('advert', 'news', 'large', 'newyear')}, 'in', A)
