"""E-0787: the one wall the designer called excellent (D-1103): the clock spring in its own room, far foot on the back edge of the floor, .8 of its size, soft shadows. Writes raw/x1.jpg (before) and raw/x2.jpg (after)."""
import sys; from PIL import Image, ImageFilter
import glob
R='/mnt/work/airaider/4/experiments/E-0676-quest-locations-and-curios-for-v6-the-tables-the-art-styles-/raw/'; S='raw/'
room=Image.open(R+'pics/q030-r10.webp').convert('RGB'); print('room',room.size)
merc=Image.open('/mnt/work/airaider/airaider-data/curio-size-page-bulk/img/merc.webp').convert('RGBA')
def scene(name,part,share,fary,x,mx,after=False):
    k=room.resize((2160,1080),Image.LANCZOS).crop((120,0,2040,1080)); up=int(.93*1080)-815; q=Image.new('RGB',(1920,1080)); q.paste(k,(0,-up)); k=q     # the room's .93 stands on y 815
    c=Image.open(R+f'cuts/q030-w10-1{"b" if after else "a"}.webp').convert('RGBA'); h=640*share; w=h*c.width/c.height; c=c.resize((round(w),round(h)),Image.LANCZOS); y=fary-part*h
    sh=Image.new('L',k.size,0); k.paste(c,(round(x),round(y)),c)
    m=merc.resize((round(448*merc.width/merc.height),448),Image.LANCZOS); k.paste(m,(round(mx),815-448),m)
    s=Image.new('RGB',(1920,175),(23,19,31)); k.paste(s,(0,905)); k.save(S+name+'.jpg',quality=90); below=max(0,y+h-905)/h; print(name,'size',share,'top',round(y),'bottom',round(y+h),'cut',round(below*100),'%'); return k
from PIL import ImageDraw; import sys; one=sys.modules[__name__]
# a soft shadow under each foot that is seen and under the merc, laid on the room before anybody stands in it
d=Image.new('L',(1672,941),0); base=one.room.copy()
def shade(spots):
    a=Image.new('L',(1920,1080),0); q=ImageDraw.Draw(a)
    for x,y,w,h in spots: q.ellipse((x-w/2,y-h/2,x+w/2,y+h/2),fill=255)
    return a.filter(ImageFilter.GaussianBlur(7))
up=int(.93*1080)-815; far=614; x=1130; w=512*535/560
s=shade([(x+.085*w,far-2,120,34),(x+.4*w,far+165,420,70),(x-292+154,813,230,44)])
room2=base.resize((2160,1080),Image.LANCZOS); full=Image.new('L',(2160,1080),0); s=s.point(lambda v:int(v*.72)); full.paste(s.crop((0,0,1920,1080-up)),(120,up)); dark=Image.new('RGB',room2.size,(14,10,22)); room2.paste(dark,(0,0),full); one.room=room2
for n,after in (('x1',False),('x2',True)): one.scene(n,.172,.8,far,x,x-292,after).size; Image.open(S+n+'.jpg').crop((620,330,1820,1005)).save(S+n+'c.jpg',quality=92)
