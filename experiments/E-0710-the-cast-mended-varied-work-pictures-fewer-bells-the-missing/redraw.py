"""What is drawn already and no longer true, and what waits for a new splash. -> redraw.json"""
from apply import *
L, K2, NEW, BIG = layers(); SB = {x['id'] for f in glob.glob(ME + '/bell/*.json') for x in J(f) if x['splash']}; sp = lambda i: os.path.exists(f"/mnt/work/airaider-splash-v6/{i.replace('/', '--')}.webp") or splashed_(i)
import cast
def splashed_(i): return KEY[i][0] == 'O' or cast.splashed(KEY[i])
S = sorted(BIG | (SB & set(NEW))); o = {'splash_again': [i for i in S if splashed_(i)], 'splash_first_time': [i for i in S if not splashed_(i)], 'sheet_again': sorted(i for i in L if drawn(KEY[i]) and (i in NEW or i in WR.lines()))}
o['sheet_waits_for_splash'] = S; json.dump(o, open(ME + '/redraw.json', 'w'), indent=0); print({k: len(v) for k, v in o.items()}, 'pillory', sum(i in WR.lines() and i not in NEW for i in o['sheet_again']))
