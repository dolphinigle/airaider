"""Three blood knights ADDED to the cast, nobody replaced (the designer: "for these 3 additonal blood kngihts i think just ADD instead of replace"). Rows designed side by side with the orc one.
python3 newmercs.py -> the rows go into E-0564, empty places into E-0620 and E-0646 (apply.py fills them), and bk/cast.json, bk/rows. Runs once."""
import json,glob,os
H=os.path.dirname(os.path.abspath(__file__)); EX=os.path.dirname(H); g1=lambda p:glob.glob(f'{EX}/{p}')[0]
def dump(o,f,raw): open(f,'w').write(json.dumps(o,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
RED=['glowing crimson','#ff2a3c']; base=dict(kind='merc',group='blood',job='Blood (Magic fighting style)',id='blood-5',body='bara',bulge='none',clothingFamily='armored, heavy')
N={
'westerner-man':dict(heritage='european',skin='fair',dress='western',name='European greatsword blood knight',archetypeFamily='gentleman',twist='A courteous European blood knight who bows to every opponent, borrows their strength through his greatsword and gives it back if they fought well.',
 personality='courteous, confident, fair, quietly thrilled by battle',expression='a faint, polite smile under burning eyes',
 face='a European face with pale skin, a long straight nose, high cheekbones, a strong square clean-shaven jaw and a thin old scar through one eyebrow; long straight ash-silver hair combed back from his forehead and falling past his shoulders; calm, glowing red eyes under dark straight brows',
 bodyText='towering bara build, enormous shoulders and chest, sculpted abs, thick arms and powerful thighs, pale skin',mark='face scar: a thin old scar through one eyebrow',heightCm=190,clothingSubtype='fluted wine-red court plate',
 clothes='polished wine-red full plate with fine silver-edged flutes fanning over the closed breastplate, a tall steel collar standing round the neck, wide smooth shoulder plates, fitted gauntlets and leg plates, a long black cape lined in deep crimson silk hanging from both shoulders to the heels, a black silk sash knotted at the hip; his head bare',
 palette=[['wine red','#6e1423'],['silver','#c9ccd6'],RED],kit='a man-high two-handed greatsword with a wavy blade, crimson light running down its waves into the hilt',variant='wavy strength-borrowing greatsword',work='Leadership: teaches recruits sword drill and good manners as the company\'s drill trainer'),
'catkin-man':dict(name='Catkin lion blood knight',archetypeFamily='hot-blooded',twist='A boisterous catkin blood knight who passes the strength his blade steals on to tired friends, with one mighty slap on the back at a time.',
 personality='boisterous, generous, loud, fearless',expression='a huge fanged grin',
 face="a rugged adult lion's face with dark smoky-brown fur, a paler ash-brown muzzle and chin, a broad black nose, a strong square jaw, big fangs, a notch in one rounded ear, a wild, thick black mane with a few glowing crimson strands, blazing orange eyes",
 bodyText='towering bara furry build, gigantic shoulders and arms, a deep furry chest over sculpted abs, thick thighs, dark smoky-brown fur, a black-tufted lion\'s tail',mark='ear: a notch in one ear',heightCm=195,clothingSubtype='half-open brick-red plate harness',
 clothes='heavy brick-red plate on his arms, legs and shoulders only, the shoulder plates shaped like roaring lion heads, held by two broad black straps that cross his bare furry chest at a round iron ring, a wide black iron belt with a thick brick-red cloth hanging at front and back, dark mail at the hips, black iron-toed boots',
 palette=[['brick red','#9c2f22'],['black iron','#1f1c1e'],RED],kit='a huge, broad single-edged sword like a butcher\'s cleaver, its edge glowing crimson and shedding sparks of red light',variant='giant crimson-edged cleaver sword',work='Athletics: hauls beams and splits logs in the Work Yard'),
'dragonkin-man':dict(name='Dragonkin war-glaive blood knight',archetypeFamily='gruff grump',twist='A grumbling dragonkin blood knight who scolds his hungry war glaive like a bad dog and makes it wait until an enemy is worth it.',
 personality='gruff, disciplined, grumbling, secretly fond',expression='a deep, impatient frown',
 face='a rugged adult dragon face with matt copper-brown scales and a dark bronze jaw and throat, a broad, square, blunt snout, a heavy brow ridge, a short row of blunt chin spikes, thick ridged black horns curving back and down like a ram\'s, narrow golden eyes with slit pupils; no ears, no head hair: smooth copper-brown scales over his crown',
 bodyText='massive bara build, very broad shoulders, a barrel of a chest, sculpted abs, thick arms and thighs, matt copper-brown scales, a dark bronze scaled belly, a long heavy tail with blunt spikes',mark='',heightCm=199,clothingSubtype='spiked black-red plate',
 clothes='thick black-red plate with a rough hammered surface, a closed breastplate with one heavy ridge, squared shoulder plates each with three short blunt spikes, massive clawed gauntlets, a long split skirt of black mail over plated legs, a ragged dark grey wolf-fur collar and open-toed armoured boots; his horned head and tail bare',
 palette=[['black-red','#3d0f14'],['dark bronze','#8a5a33'],RED],kit='a long black-shafted war glaive with a wide hooked blade that glows crimson and tugs forward, wisps of red light streaming into it',variant='hungry crimson war glaive',work='Smithing: hammers and mends the company\'s armour at the forge, muttering at every dent')}
if __name__=='__main__':
    os.makedirs(H+'/bk/rows',exist_ok=True); assert not os.path.exists(H+'/bk/cast.json'),'done already'; C=[]; RW={}
    for t,x in N.items():
        i=t+'/blood-5'; f=glob.glob(f"{g1('E-0564-*')}/tables/{t}/rows/blood.json")[0]; raw=open(f).read(); q=json.loads(raw); assert 'blood-5' not in {y['id'] for y in q}; r={k:{**base,**x}[k] for k in q[0] if k!='lowerGarment'}; q.append(r); dump(q,f,raw)
        for f in glob.glob(f"{g1('E-0620-*')}/{t}-merc/batches/*.json"):
            raw=open(f).read(); q=json.loads(raw); s=[y for y in q if y['id']=='blood-4']
            if s: q.append({**{k:('' if isinstance(v,str) else [] if isinstance(v,list) else False) for k,v in s[0].items()},'id':'blood-5'}); dump(q,f,raw); break
        else: raise SystemExit('no splash file '+t)
        f=f"{g1('E-0646-*')}/table/{t}.json"; raw=open(f).read(); q=json.loads(raw); k=next(n for n,y in enumerate(q) if y['id']=='blood-4'); q.insert(k+1,{'id':'blood-5','concept':dict.fromkeys(q[k]['concept'],''),'art':dict.fromkeys(q[k]['art'],'')}); json.dump(q,open(f,'w'),indent=1,ensure_ascii=False)
        C.append(dict(job='blood knight',id=i,becomes=x['twist'],why='added to the cast, nobody replaced',note='dark red plate and a blade that glows deep red with stolen strength')); RW[i]={k:v for k,v in r.items() if k!='group'}; RW[i]['id']='blood-5'
    json.dump(C,open(H+'/bk/cast.json','w'),indent=0,ensure_ascii=False); [json.dump([],open(f'{H}/bk/{n}.json','w')) for n in('trades','bells')]; json.dump(RW,open(H+'/bk/rows/merc-job-0.json','w'),indent=0,ensure_ascii=False); print(len(C),'added')
