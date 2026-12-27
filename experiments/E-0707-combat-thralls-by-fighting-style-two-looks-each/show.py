"""E-0707: rows printed to be read. python3 show.py TABLE|all [ID..]; python3 show.py random N SEED"""
import glob, json, os, random, sys
H = os.path.dirname(os.path.abspath(__file__)); A = [(f.split('/')[-3], x) for f in sorted(glob.glob(H + '/tables/*/rows/*.json')) for x in json.load(open(f))]; a = sys.argv[1:]
if a[0] == 'random': A = random.Random(a[2] if len(a) > 2 else 1).sample(A, int(a[1]))
elif a[0] != 'all': A = [(t, x) for t, x in A if t == a[0] and (not a[1:] or x['id'] in a[1:])]
for t, x in A: print(f"\n## {t} {x['id']} | {x['name']} | {x['archetypeFamily']} | {x['disposition']} | {x['body']} {x['heightCm']} {'bulge ' + x['bulge'] if x.get('bulge') else ''} {x.get('heritage', '')}/{x.get('skin', '')}/{x.get('dress', '')}\n{x['twist']}\nBEFORE {x['before']} | P {x['personality']} | E {x['expression']}\nFACE {x['face']}\nBODY {x['bodyText']} | MARK {x['mark']}\nCLOTHES [{x['clothesKind']} {x['ragsCut']}{x['clothingFamily']}: {x['clothingSubtype']}] {x['clothes']}\nCOL {', '.join(a + ' ' + b for a, b in x['palette'])}\nKIT {x['kit']} | {x['variant']} | {x['jobPiece']} | WORK {x['work']}\nRESTRAINT [{x['restraintWeight']}] {x['restraint']} | KEEP {x['keepsake']}")
