# asks Haiku for the named boxes that the first reading gave only as a list
import json,re,sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from read import ART,grid,ask
R="List every room of the building on this screen that has a sign or plate with its name (or, without a name, every room). "
Q={
'screens/fort-1-busy.jpg':R,'screens/fort-3-starter.jpg':R,'screens/fort-4-one-row.jpg':R,'screens/fort-5-data-view.jpg':R,'screens/goals-1-fort.jpg':R,'screens/build-3-layer.jpg':R,'screens/fort-2-goods-expanded.jpg':R,'screens/fort-6-goods-card.jpg':R,
'screens/jobs-layer-1.jpg':R,'screens/toggles-layer-1.jpg':R,
'screens/fort-1-busy.jpg#menu':'Look only at the column of icons at the far left edge and at the row of round or square icons near the top right, left of the End Week button, and at the very top bar. List each icon one by one, saying what the icon shows, with its own box. ',
'screens/fort-3-starter.jpg#menu':'Look only at the column of icons at the far left edge and at the very top bar. List each icon or number group one by one, saying what the icon shows, with its own box. ',
'screens/fort-1-busy.jpg#bar':'Look only at the very top bar (the top 5 percent). List each icon-and-number group from left to right one by one, saying what the icon shows, with its own box. ',
'special-edition-guide/1-top.jpg':'List every button, arrow and tab and every link on this page. ',
'jobs':None}
T='The first picture is a screen of a computer game. The second is the same screen with a grid over it: lines every 5 percent of the width and of the height, numbered 0 to 95. %sAnswer with JSON only, an array: [{"label":"the name or what it shows","box":[left,top,right,bottom]}]. The box is in percent of the width and height, with one decimal, read off the grid, tight round the thing.'
def one(k):
    if not Q[k]: return
    im=Image.open(ART+k.split('#')[0]).convert('RGB'); im.thumbnail((1568,1568),Image.LANCZOS)
    for _ in range(3):
        try: r=json.loads(re.search(r'\[.*\]',ask([im,grid(im)],T%Q[k],t=110),re.S).group(0)); break
        except Exception as e: r=[{'label':'ERR '+str(e)[:80],'box':[0]*4}]
    json.dump(r,open('raw/read2-'+k.replace('/','~').replace('#','_')+'.json','w'),ensure_ascii=False)
    print('##',k,'\n','; '.join(f"{','.join(f'{v:.1f}' for v in e['box'])} {e['label'][:40]}" for e in r),flush=True)
with ThreadPoolExecutor(5) as x: list(x.map(one,Q))
