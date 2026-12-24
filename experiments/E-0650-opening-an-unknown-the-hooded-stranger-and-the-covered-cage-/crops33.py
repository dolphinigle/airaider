# Close crops, layout beside finished, enlarged, for the checks of round 33
from PIL import Image
import os
O='raw/refs/r33/chk'; os.makedirs(O,exist_ok=True)
def pair(lay,fin,box,name): # box in 1600x900
    A=Image.open(f'raw/refs/r33/{lay}.png').convert('RGB'); B=Image.open(f'raw/pics/{fin}.png').convert('RGB').resize((1600,900),Image.LANCZOS); w,h=box[2]-box[0],box[3]-box[1]; k=max(1,min(3,760/w,900/h)); S=Image.new('RGB',(int(2*w*k)+20,int(h*k)),'white')
    for j,i in enumerate((A,B)): S.paste(i.crop(box).resize((int(w*k),int(h*k)),Image.LANCZOS),(j*(int(w*k)+20),0))
    S.save(f'{O}/{name}.png')
pair('6-summary-cards','c33-sum-cards',(120,85,950,460),'cards-top')
pair('6-summary-cards','c33-sum-cards',(120,450,1500,830),'cards-low')
for n,b in dict(vashti=(700,330,1000,900),ilyra=(60,60,360,600),silvan=(1250,330,1600,900)).items(): pair('5-summary-stand','c33-sum-stand',b,'stand-'+n)
pair('2-opened','c33-opened',(150,60,900,900),'opened')
pair('1-before','c33-before',(0,300,800,900),'before-left'); pair('1-before','c33-before',(800,300,1600,900),'before-right')
