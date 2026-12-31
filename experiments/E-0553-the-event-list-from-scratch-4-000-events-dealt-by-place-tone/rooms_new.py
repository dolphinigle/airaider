"""Events for the Holiday Room, the Mail Room and people on vacation (D-1103 point 4164): table/rooms/pilot.json, the first four, not in the final list yet.
RUN=1 python3 rooms_new.py plan | prompts "the designer's words"; set `rooms`; python3 rooms_new.py page is rooms_page.py"""
import json, re, sys
import art_lean as A, buildings as Z, gentle_art as G
for a, b in (('Holiday Room', 'Suite'), ('Mail Room', 'Post Office')): Z.K.setdefault(a.lower(), dict(v5=a, first=a, second=b))  # not in table/buildings.json until their tiers have names
Z.SLOT = re.compile(r'\{(' + '|'.join(map(re.escape, Z.K)) + r')(?:\|([^|{}]*)\|([^|{}]*))?\}')
EV = json.load(open('table/rooms/pilot.json')); ID = [f"{e['id']}-{e['draw']}" for e in EV]; A.everything = lambda: EV
G.scene = lambda: {f"{e['id']}-{e['draw']}": e['scene'] for e in EV}
NEW = [i for i in ID if i[:4] >= 'h005']  # drawn after the designer's first look
if __name__ == '__main__': G.plan('rooms2', *NEW) if sys.argv[1] == 'plan' else G.prompts('rooms2', '4164', sys.argv[2])
