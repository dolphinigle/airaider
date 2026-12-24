"""The six rooms' people, places by hand (x, y of the feet in %), sized by depth.  python3 people.py"""
import json, fit as F; P = F.P
AT = {'garden-T4': ((26, 80), (52, 73), (76, 84)), 'kitchen-T2': ((50, 71), (91, 84), (8, 85)), 'library-T4': ((37, 73), (62, 73), (90, 84)), 'laundry-T2': ((28, 78), (54, 73), (78, 80)), 'apothecary-T2': ((50, 74), (34, 82), (66, 84))}
for r, pl in AT.items():
    k = f'rooms/{r}-X'; P.CAST[k] = F.CAST[f'rooms/{r}']; (F.RAW/f'places/{k}.json').write_text(json.dumps(dict(places=[dict(x=x, y=y, behind=False, why='by hand') for x, y in pl]))); P.show(k); print('   sizes', [round(P.size(k, y)*100) for _, y in pl])
