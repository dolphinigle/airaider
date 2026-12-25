"""The ceiling and second storey questions alone, three reads each: python3 ceil.py <id> ..."""
import sys, json, re, collections; from concurrent.futures import ThreadPoolExecutor; from ask import ask; import demo as D
Q = '''A game room seen from the side. Look only at the top quarter of the picture and at the structure. Answer with one JSON object only:
{"top": "in a few words, what fills the picture along its top edge", "covered": how many percent of the top edge's width show the UNDERSIDE of a ceiling, roof or rock vault (a flat back wall that simply runs up out of the picture is NOT a ceiling; single beams or hanging things do not count),
"upper_floor": true only if there is a whole second floor of the building that people could live on, with its own rooms or a wide deck above the main floor, "upper_note": "what it is"}'''
def one(i):
    im = D.frame(f'{i}.png').convert('RGB'); R = []
    for _ in range(3):
        try: R.append(json.loads(re.search(r'\{.*\}', ask([im], Q), re.S)[0]))
        except Exception: pass
    c = sorted(int(float(a.get('covered') or 0)) for a in R); u = sum(a.get('upper_floor') is True for a in R); return f"{i}: covered {c}, upper {u}/{len(R)}" + (f" {next(a['upper_note'] for a in R if a.get('upper_floor') is True)}" if u else '') + (f" | {R[0].get('top')}" if R else '')
with ThreadPoolExecutor(6) as ex:
    for o in ex.map(one, sys.argv[1:]): print(o, flush=True)
