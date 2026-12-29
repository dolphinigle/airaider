"""The envoys' sprite sheets: the merc's fourteen pictures (E-0646 table.py text(), its rules in E-0646 HOWTO.md), but the two "work" pictures are the envoy giving us the job, the way the faction brings its message (D-1103 point 3668).
  python3 -B sheets.py     -> prompts/sheet-<id>.txt and raw/in/<id>.png (the envoy on plain grey), for every row of sheets.json; then ./drawsheets.sh [id ...]"""
import glob,json,os,sys
from PIL import Image
ME=os.path.dirname(os.path.abspath(__file__)); X=glob.glob(ME+'/../E-0646-*')[0]; sys.path.insert(0,X); sys.argv=['x']
import table as T
import people
os.chdir(ME); os.makedirs('raw/in',exist_ok=True); R=json.load(open('sheets.json'))
def pic(i): k,s,j=i.split('-')[0],i.split('-')[1][:-1],int(i[-1]); return people.P[k][s][j-1]['pic'] or f'envoy-{i}'
RACE=dict(tribes='wolfkin',bazaar='catkin',throne='dragonkin')
for i,a in R.items():
    k,s=i.split('-')[0],i.split('-')[1][:-1]; t=T.text({'id':f"{RACE.get(k,'human')}-{s}/{i}",'other':'',**a})   # the id only tells text() the sex and the fur or scales
    for o,n in (('9. At work, the movement starts.','9. Giving a mercenary company a job, the movement starts.'),('10. At work, the same movement finished.','10. Giving the job, the same movement finished.'),('In both work pictures the thing they work on, and anybody else, is small enough to be seen whole, with free magenta to its left and right.','Pictures 9 and 10 show the character alone, in the same spot, speaking to somebody outside the picture at the right.')):
        assert t.count(o)==1,(i,o); t=t.replace(o,n)
    open(f'prompts/sheet-{i}.txt','w').write(t); im=Image.open(f'raw/pics/{pic(i)}.png').convert('RGBA'); g=Image.new('RGBA',im.size,'#b9b4ab'); g.alpha_composite(im); g.convert('RGB').save(f'raw/in/{i}.png'); print(i,len(t.split()),'words')
