"""The nine factions' accepted marks (point 2714, drawn in E-0670) -> raw/marks/mark-<id>.webp (for the cloth) and emblem-<id>.webp (on its disc). The stand-ins cut by code (point 2707) are in git. python3 marks.py"""
import glob, json, shutil
X = glob.glob('../E-0670-*')[0] + '/'; W = json.load(open(X + 'where.json'))
N = dict(jarldom='Northern Jarldom', kingdom='Western Kingdom', empire='Eastern Empire', isles='Southern Isles', tribes='Wolfkin Tribes', bazaar='Catfolk Bazaar', woods='Elven Woods', throne='Dragon Throne', horde='Orc Horde')
for k, n in N.items():
    for a, b in (('mark', 'Faction marks'), ('emblem', 'Factions')): shutil.copy(f'{X}raw/cut/{W[f"{b} / {n}"]}.webp', f'raw/marks/{a}-{k}.webp')
