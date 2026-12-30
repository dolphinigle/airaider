import sys; sys.path.insert(0,'/mnt/work/airaider/4/tools'); from art_vision import read_haiku; from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
Q="Left: a harbour room of a 2D game with its sky cut out: flat orange stands where the sky was. Right: the same place as painted. Follow each thin rope and spar that crosses the sky on the right: is it whole on the left, dotted, or gone? Then: is any blob, fringe or ghost of sky or cloud left on the orange? At most 40 words."
J=[('port-t4',(520,60,1000,420)),('port-t4',(960,60,1440,420)),('port-t4-winter',(520,60,1000,420)),('port-t3',(340,80,900,420)),('port-t3-winter',(340,80,900,420)),('port-t2',(280,0,900,330)),('port-t1',(500,10,1330,350))]
def one(q):
    r,c=q; A,C=Image.open(f'raw/tmp/{r}-view.jpg').crop(c),Image.open(f'../../v6/fort/rooms/{r}.webp').convert('RGB').crop(c); o=Image.new('RGB',(A.width*2+10,A.height),'white'); o.paste(A,(0,0)); o.paste(C,(A.width+10,0)); o=o.resize((round(o.width*1.5),round(o.height*1.5))); f=f'raw/tmp/{r}-{c[0]}-rope.jpg'; o.save(f,quality=95); return r,read_haiku([f],Q,'You compare pictures exactly.')
with X(5) as ex: [print('==',*t) for t in ex.map(one,J)]
