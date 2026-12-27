"""every row of the table read by Haiku for faults: readall.py [commit]   with a commit, only the rows changed since it (round 27)"""
import sys,glob,os; sys.path.insert(0,glob.glob('../E-0674-*')[0]); import look as L, rows as W
from concurrent.futures import ThreadPoolExecutor as X
made={l.split(' | ')[0]:l.strip().split(' | ',1)[1] for l in open('made.txt') if ' | ' in l}
def txt(u,k,r): return f"{r['name']} (tier {k[1]} of 4{', below ground' if u else ''}). {r['space']}. {'. '.join(x for x,_ in r['big'])}. Also: {', '.join(r['things']) or 'nothing'}. Walls: {r['walls']}."
A=[(u,k,r) for u in (False,True) for k,r in W.rows(u).items()]
J=[(u,k,txt(u,k,r)) for u,k,r in A]
if __name__=='__main__':
    if len(sys.argv)>1: O={(u,k):txt(u,k,r) for u in (False,True) for k,r in W.rows(u,was=sys.argv[1]).items()}; J=[j for j in J if O.get(j[:2])!=j[2]]
    def f(j):
        u,k,t=j; m=f' It makes, by tier of the goods: {made[k[0]]}; a room may show goods of its tier or lower.' if k[0] in made else ''
        return L.ask([],f'A room in a cheerful medieval fantasy fort, a place in a game, described for a painter. Building: {k[0]}.{m}\n\n{t}\n\nYou know real castles, inns and workshops. Name only real faults: 1. a thing that nobody would put in this room, or that is impossible or absurd (magic and big landmarks are fine); 2. a small thing standing in the middle of a carpet, an aisle or a corridor; 3. two sentences that contradict each other or describe the same thing twice; 4. a sentence that is not plain, natural English. At most 40 words. If there is none, say only FINE.').strip()
    print(len(J),'rows')
    with X(8) as x:
        for j,a in zip(J,x.map(f,J)):
            if not a.startswith('FINE'): print('==',*j[1],'below' if j[0] else '','|',a.replace('\n',' '))
