"""A second look at single doubts on sheets of the new bodies"""
import sys,os; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4')
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
Q={'northerner-man~animal-handling-2':'Look at the goats. Are they grown goats (horns, beard, long face) or baby kids?','southerner-man~spirit-nature-3':'Look at the elephant. Is it a grown elephant drawn small, or a baby calf? Does it wear a bell?','wolfkin-man~leadership-5':'Look at the cat. A grown cat or a kitten?','westerner-man~blood-4':'Does he wear bells anywhere? Where, in which pictures?','westerner-man~alchemy-2':'Does he wear bells anywhere, or are they gold beads, coins or tassels?','orc-man~thrall-survival-5':'Is there blood on him or the trap, or is it a blush, rust or paint?','northerner-man~lore-1':'Is there a Christian cross on his clothes, or only an ornament pattern?','catkin-woman~roguery-6':'Does she wear bells, or gold beads or coins?','northerner-man~elemental-2':'In the last picture of the bottom row, is his second arm there or plausibly hidden?'}
def go(n):
    im=Image.open(f'raw/pics/sheet-{n}.png').convert('RGB'); o=f'raw/in/nine-{n}.png'; im.save(o); v=ask([o],'A sprite sheet of one fantasy character. '+Q[n]+' Answer in two short sentences.'); os.remove(o); return n,v
with X(5) as e:
    for n,v in e.map(go,Q): print(n,'|',v.strip().replace('\n',' ')[:330])
