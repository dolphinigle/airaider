"""Haiku traces the arms of a splash, on the figure enlarged. python3 arms.py ID~.. """
import sys,os; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q='The painted scene shows one main character. Follow each arm of theirs slowly: shoulder, upper arm, elbow, forearm, wrist, hand. For each arm say where the elbow is, which way it bends, whether upper arm and forearm have a believable length and join, whether the hand is the correct one (left or right, thumb on the right side) and what it holds. Then the same check for a weapon held in both hands: could a real person hold it so? Be strict: a joint that bends the wrong way, a forearm that starts nowhere, a hand on the wrong arm are faults. Last line: OK, or WRONG and the fault in a few words.'
def one(n):
    im=Image.open(n if '/' in n else f'raw/pics/{n}.png').convert('RGB'); w,h=im.size; f=f'/tmp/claude-1000/s/949761096634/scratchpad/arm-{os.path.basename(n)[:40]}.png'; im.crop((0,0,int(w*.75),h)).resize((int(w*.75*1.35),int(h*1.35))).save(f); return n,ask([f],Q)
with X(6) as ex:
    for n,a in ex.map(one,sys.argv[1:]): print('##',n,'\n  ',a.strip().replace('\n','\n   ')[:1300] if len(sys.argv)<5 else a.strip().split('\n')[-1][:250])
