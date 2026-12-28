"""Haiku looks at new-job splashes: job at a glance, limbs, our bans, clothes. python3 look8.py LIST(ids with ~)"""
import sys,os,json,glob; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from concurrent.futures import ThreadPoolExecutor as X
R={}
for f in glob.glob('picks/rows/*.json')+glob.glob('bk/rows/*.json'): R.update(json.load(open(f)))
def one(n):
    r=R[n.replace('~','/')]; q=f"""One square game picture: on the left a painted scene with one main character, on the right four small head portraits of the same person.
1. Without any hint: what is this person's job? One line.
2. Count the main character's arms and legs. Is any limb missing, extra, on the wrong side or bent the wrong way? Does each hand hold its thing in a way that works?
3. Is there anywhere a bell, a Christian cross, a church, blood, a child or young animal, readable letters or numbers, bare breasts or bare private parts?
4. They should wear and carry: {r['clothes']} / {r['kit']}. Name only what is clearly wrong or missing.
5. Are the four portraits the same person, four different faces, on plain magenta, not cut off at the top?
Last line: OK, or FAULT: and the real faults in a few words."""
    return n,ask([os.path.abspath(f'raw/pics/{n}.png')],q)
L=[l.strip() for l in open(sys.argv[1]) if l.strip()]
with X(6) as ex:
    for n,a in ex.map(one,L): print('##',n,'|',R[n.replace('~','/')]['name'],'\n  ',a.strip().replace('\n','\n   ')[:1500],flush=True)
