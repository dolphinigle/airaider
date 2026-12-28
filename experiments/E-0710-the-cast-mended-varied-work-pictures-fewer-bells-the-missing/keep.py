"""which 60 of the drawn pillory sheets stay (the pillory in about 1 in 10): the most different pictures"""
from work_all import *
L=[k for k in sorted(A) if trade(k)=='punisher' and drawn(k) and re.search('pillor',now(k))]; print(len(L),'drawn pillory sheets')
msg='\n'.join(f'{i+1}. {R[k]["name"]}: {now(k)}' for i,k in enumerate(L))+'\n\nEach line is one fighter\'s two-picture work animation with a thrall in a pillory. Only 60 of them stay. Choose the 60 that are the most different from each other and the most fun, across all kinds of people. Reply with one JSON object on ONE line: {"n": [60 numbers]}.'
def go(): q=json.loads([l for l in P.ask('You choose pictures for a game, side by side.',msg,effort='low',writes=False)[0].split('\n') if l.strip().startswith('{')][-1])['n']; assert 55<=len(set(q))<=62; return q
json.dump(sorted(L[i-1][1] for i in P.tries(go,'keep')),open(ME+'/keep-pillory.json','w'),indent=0)
