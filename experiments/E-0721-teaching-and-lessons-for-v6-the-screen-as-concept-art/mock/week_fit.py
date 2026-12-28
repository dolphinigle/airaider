"""week-2: the painted row is 14 px too tall for its place: divider up 4, lessons up 7, the logs divider down 8; all else the accepted report -> raw/pics/week-2-m.png, raw/ref/week-2-{row,crop}.jpg"""
from PIL import Image,ImageDraw,ImageFilter; import numpy as np
p=Image.open('raw/ref/week-plan2.png').convert('RGB'); n=Image.open('raw/pics/week-2.png').convert('RGB').resize(p.size,Image.LANCZOS)
g=np.asarray(n.convert('L'),int)[640:700,1122:1644]<150; print('ink',[int(x) for x in g.sum(1)])
END=670
o=p.copy(); paper=p.crop((1116,704,1648,718)); 
for y in range(518,718,14): o.paste(paper.crop((0,0,532,min(14,718-y))),(1116,y))
def put(src,box,dy):
    c=src.crop(box); m=Image.new('L',c.size,0); ImageDraw.Draw(m).rectangle((3,1,c.width-4,c.height-2),fill=255); o.paste(c,(box[0],box[1]+dy),m.filter(ImageFilter.GaussianBlur(1)))
put(n,(1118,523,1646,556),-4); put(p,(1118,661,1646,705),8); put(n,(1118,556,1646,END),-7)
o.paste(paper.crop((262,0,274,13)),(1376,655)) # the painted logs' tip
o.paste(o.crop((1268,644,1289,663)),(1332,644)) # 9/11: the bar as full as its number
o.save('raw/pics/week-2-m.png'); o.crop((1100,380,1672,941)).resize((1716,1683),Image.LANCZOS).save('raw/ref/week-2-crop.jpg',quality=93); o.crop((1110,425,1660,720)).resize((1650,885),Image.LANCZOS).save('raw/ref/week-2-row.jpg',quality=94)
