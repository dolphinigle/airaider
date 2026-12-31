"""Pictures for the events of the retired (D-1103 points 4199, 4205): RUN=1 python3 homes_new.py plan ID.. | prompts "the designer's words"; set `homes` in table/art/gentle/, then gentle_draw.sh homes ID.."""
import json, sys
import art_lean as A, gentle_art as G
EV = [e for e in map(json.loads, open('table/final/four.jsonl')) if (e.get('src') or '').startswith('homes/')]; A.everything = lambda: EV
SCENE = {'e8099-3': 'he comes in through our fort gate, rolling a cheese as big as a cart wheel in front of him and beaming; she holds the gate open and laughs', 'e8134-4': 'in our fort yard a giant boar with a ribbon round its neck eats a cake off a table, five more cakes waiting; she has her arm round its neck and laughs; he, the baker, stands behind the table in an apron and holds another cake up out of its reach'}
G.scene = lambda: SCENE
if __name__ == '__main__': G.plan('homes', *sys.argv[2:]) if sys.argv[1] == 'plan' else G.prompts('homes', '4205', sys.argv[2])
