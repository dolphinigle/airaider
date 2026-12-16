"""Group installed paintings by measured 3:4 loss. Never rate an alpha cutout by aspect."""
import csv
from collections import Counter
from pathlib import Path
from statistics import median

folder = Path(__file__).resolve().parent / 'raw'
with (folder / 'headers.csv').open() as source:
    rows = list(csv.DictReader(source))
with (folder / 'native.csv').open() as source:
    native = {row['path']: row for row in csv.DictReader(source)}

assert len(rows) == len({row['path'] for row in rows})
print('All installed', Counter((row['kind'], row['library']) for row in rows))
painted = [row for row in rows if row['alpha_flag'] == '0']
for row in painted:
    for key in ('native_width', 'native_height'):
        row[key] = native.get(row['path'], {}).get(key, '')
for kind in ('merc', 'thrall'):
    group = [row for row in painted if row['kind'] == kind]
    print(kind, 'paintings', len(group), 'alpha', sum(row['kind']==kind for row in rows)-len(group))
    for source in sorted({row['source'] for row in group}):
        part = [row for row in group if row['source']==source]
        print(source, 'native', Counter('missing' if not r['native_width'] else 'square' if
              r['native_width']==r['native_height'] else 'non-square' for r in part))
        loss = [float(r['full_card_loss_pct']) for r in part]
        print('axis', Counter(r['axis'] for r in part), 'median loss', round(median(loss),2),
              'thresholds (cumulative)', {x:sum(v>=x for v in loss) for x in (5,10,15,20,25,30,35)})
    if group:
        loss = [float(r['full_card_loss_pct']) for r in group]
        print('min median max', min(loss), median(loss), max(loss))
        print('bins',Counter(next(bound for bound in [5,10,20,30,101] if v<bound) for v in loss))
with (folder/'painted.csv').open('w') as output:
    writer=csv.DictWriter(output,fieldnames=painted[0].keys())
    writer.writeheader()
    writer.writerows(sorted(painted,key=lambda r:-float(r['full_card_loss_pct'])))
