"""Haiku reads each whole sheet against its concepts. python3 -B look.py [names]"""
import sys,json,glob,os,concurrent.futures as cf; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); import hk
E=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D={x['id'].replace('/','--'):x for x in json.load(open(E+'/pilot/concept.json'))}
K=['idle','sad','leisure','rest','talk','angry','surprised','celebrate','work','work','walk','walk','blow','blow']; T=['','','','','','',' (clothes torn)','',' (start)',' (finished)',' right leg forward, some chest shows',' left leg forward, some back shows',' (drawn back)',' (landing)']
def go(u):
    x=D[u]; return u,hk.ask([f'/mnt/work/airaider-splash/pages/pose6/out/{u}.png'],'A sprite sheet of one character: rows of 5, 5 and 4 pictures. The idea of each:\n'+'\n'.join(f'{i+1}. {x[a]}{t}' for i,(a,t) in enumerate(zip(K,T)))+'\nReply in four lines. NOT SHOWN: numbers of pictures that do not show their idea, with why in five words. BROKEN: numbers with extra or missing limbs, a weapon changing hands between 13 and 14, or a body or thing cut off by a cell line. EFFECTS: numbers with drawn lines, marks, sparkles, letters. LEGS: are different legs in front in 11 and 12, yes or no. Write none where there is none.')
with cf.ThreadPoolExecutor(6) as ex:
    for u,r in ex.map(go,[n for n in(sys.argv[1:] or D) if os.path.exists(f'/mnt/work/airaider-splash/pages/pose6/out/{n}.png')]): print('##',u); print(r,flush=True)
