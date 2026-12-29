"""The body types: python3 -B bodies.py -> women-bodies.json (who changes), docs/design/body-types.md, and the page's data and pictures in the folder given as argument."""
import sys
if '--again' not in sys.argv: raise SystemExit('The tables hold the new bodies since 29 December 2026 (apply_bodies.py): the "before" numbers would come out wrong. Change body-shares.md by hand.')

import contextlib,io,re,collections,os,json,random,sys; OUT=sys.argv[1] if len(sys.argv)>1 else ''
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
V=json.load(open('mature.json')); M={i for i in V if V[i]>=2 or look(i)=='MATURE' and V[i]>0}
bulk=lambda i:open(f'{H}/raw/bulk/{nm(i)}.txt').read().strip().split()[-1].strip('.*') if os.path.exists(f'{H}/raw/bulk/{nm(i)}.txt') else ''
NAMED={'southerner-woman/intimidation-6','catkin-woman/mining-1','orc-woman/smithing-5','northerner-woman/nature-5'}   # Muscular only by the designer's name (2026-12-29); Haiku could not see their line (toned3.py), it only finds candidates
def build(i):   # who shows clear muscle in the splash (toned2.py, else bulk.py): Toned, or Muscular when named
    f=f'raw/toned2/{nm(i)}.txt'; v=re.sub('[^A-Z]','',open(f).read().strip().split()[-1]) if os.path.exists(f) else ''; v=v if v in('MUSCULAR','TONED') else bulk(i)
    return 'MUSCULAR' if i in NAMED else 'TONED' if v in('MUSCULAR','TONED') and (v=='MUSCULAR' or R[i]['body']=='athletic') else ''
be=re.compile(r'belly|heavy-set|plump|soft stomach',re.I); tx=re.compile(r'\b(thick|heavy|massive|powerful|big|sturdy),? (?:\w+,? )?thighs|very wide hips|broad hips',re.I); new={}
for i in (i for i in R if '-woman/' in i):
    b,t=R[i]['body'],R[i]['bodyText']; new[i]='mature' if i in M else 'plump' if b=='thick' else 'muscular' if build(i)=='MUSCULAR' else 'toned' if b=='athletic' or build(i)=='TONED' else 'thick' if b in('curvy','voluptuous') and tx.search(t) and not be.search(t) else b
json.dump({i:n for i,n in sorted(new.items()) if n!=R[i]['body']},open('women-bodies.json','w'),indent=0)
WO=[('curvy','Curvy','An hourglass: full bust, clear waist, round hips. The commonest woman.','Everything in balance; nothing is very big.','a curvy hourglass build: a full bust, a clear waist, round hips'),
('slender','Slender','Tall and willowy: long legs, narrow waist, slim arms.','No big curves and no clear muscle.','a tall, willowy build: long legs, a narrow waist, light muscle'),
('voluptuous','Voluptuous','A very full bust first, with wide hips and a soft waist.','The bust is what you notice. In Thick it is the legs.','a voluptuous build: a very full bust, wide hips, soft strong thighs'),
('thick','Thick','Full, strong thighs and wide hips, with a flat stomach.','A little heavier in the legs than Curvy, never huge. No belly.','a thick build: full strong thighs, wide hips, a clear waist, a flat stomach'),
('plump','Plump',"The women's Chubby, a chubby innkeeper: soft and rounded all over, with full cheeks, plump arms, a thick soft waist and wide hips.",'Chubby, and only moderately: the softness is spread evenly from bust to hips. If the belly stands out by itself like a ball, she looks pregnant, and it is wrong.',"a chubby build, like a cheerful innkeeper's: full round cheeks, soft plump arms, a full bust, a thick soft waist, wide hips, full thighs, little visible muscle"),
('toned','Toned','Slim, firm and fit: a flat stomach with only a hint of muscle.','Most women with muscle are Toned.','a toned build: slim, firm and fit, a flat stomach with only a hint of muscle, slim firm arms'),
('muscular','Muscular','Clean muscle: defined abs, visible muscle on arms and legs. Still sexy.','Never hyper-muscular. A full six-pack is always Muscular; Toned has only hints.','a muscular build: clean, clearly visible muscle on the arms and legs, defined abs, a sexy, feminine figure'),
('mature','Mature','A woman in her late thirties to fifties, seasoned and still beautiful.','Her face shows it: lines at the eyes and mouth, or grey in the hair. Any figure.','a mature woman of fifty, whose face shows it: lines at the eyes, lines beside the mouth; then her own figure')]
MO=[('hunk','Hunk','Tall and athletic: hard muscle, abs, narrow waist.','Big, but still slim at the waist.','an athletic hunk build: hard muscle, sculpted abs, strong shoulders, a narrow waist'),
('bara','Muscular','Towering: huge chest, thick arms and thighs, sculpted abs.','Bigger everywhere than a Hunk. Always abs, never a belly.','a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs'),
('musclegut','Beefy',"A Muscular man's huge, hard arms, shoulders and chest over a thick, solid waist with only a slight, firm belly.",'The muscle is what you notice, the belly comes second. No abs, or he is Muscular. If he looks fat, the belly is too big.','a huge, very broad beefy build: huge, hard, clearly defined arms, shoulders and chest, massive muscular thighs, a thick, heavy, solid waist with a slight, firm belly'),
('bear','Burly','The bear archetype, huge and heavy: a barrel chest, massive arms and legs, a wide, firm middle, often hairy.','Bulk and strength everywhere; less cut than Beefy, and his middle is solid, never slack.','a huge, burly build, the bear archetype: a broad barrel chest, massive thick arms, thighs like tree trunks, a wide, firm, solid middle'),
('chubby','Chubby',"Soft and rounded all over, and only moderately: full cheeks, soft thick arms, a thick soft waist, a gently rounded belly. The men's Plump.",'Hardly any muscle to see.','a chubby build: full round cheeks, soft thick arms, a plump chest, a thick soft waist, a soft, gently rounded belly, soft full thighs, no visible muscle'),
('lean','Lean','Slim and wiry: tight muscle, long limbs.','Thin but hard. A Slender man is smoother.','a thin, wiry build: narrow shoulders, thin sinewy arms, a flat chest, long limbs'),
('slender','Slender','The bishounen: a beautiful, graceful man, slim and long-legged, with a narrow waist and a fine face.','Princely and smooth, never wiry. Mostly elves and humans.','a slender bishounen build: narrow shoulders, slim arms, a smooth flat chest and stomach, a narrow waist, long legs'),
('mature','Mature','An older man, forties to fifties, solid and strong.','His face shows it: lines, grey hair or beard.','a mature build: an older, solid, strong body')]
ORD={'woman':['curvy','slender','voluptuous','thick','plump','toned','muscular','athletic','mature'],'man':[m[0] for m in MO]}; cnt={}
_f=json.load(open('body/final.json')); FN={**_f['label'],**{i:x['body'] for i,x in _f['change'].items()}}
for g in('woman','man'):
    for k in('merc','thrall'):
        w=[i for i in R if f'-{g}/' in i and ('/thrall-' in i)==(k=='thrall')]; a=collections.Counter(R[i]['body'] for i in w); n=collections.Counter(new.get(i,R[i]['body']) for i in w); 
        if g=='woman':   # the designer's shares, 2026-12-29: curvy, slender, voluptuous as before; Athletic is 1% Muscular, the rest Toned; the old Thick is 1% Plump, the rest Thick; Mature are 20 new mercs. Thick and Plump: thick-split.json
            o=round(.01*len(w)); add=12 if k=='merc' else 8   # 20 NEW mature women, nobody replaced ("just ADD a few instead of replacing. like add 20 spread across"; "mature women should be split, the percentage is for both merc/thrall")
            n=collections.Counter(FN.get(i,R[i]['body']) for i in w); n['mature']=add   # as chosen: body/final.json
        if g=='man':   # the designer, 2026-12-29: "ok just make it 4.8%" for Slender; "1% put back to hunk" "so that hunk one doesnt change"
            n=collections.Counter(FN.get(i,R[i]['body']) for i in w)   # as chosen (slender_pick.py, hunk_fix.py): Slender 4.8%, Hunk as before, Beefy = Burly = Lean, Chubby 2%
        cnt[g,k]=(len(w),a,n); N2=sum(n.values()); assert N2==len(w)+({'merc':12,'thrall':8}[k] if g=='woman' else 0)
        print(g,k,len(w),{b:(a[b],n[b],round(100*n[b]/N2,1)) for b in ORD[g] if a[b] or n[b]})
pc=lambda x,t:f'{100*x/t:.1f}%'
MORE={}; EX=dict(woman=dict(mature=['southerner-woman/crafting-5','orc-woman/polearm-1'],toned=['orc-woman/two-handed-heavy-1','easterner-woman/bow-3'],muscular=['southerner-woman/intimidation-6','northerner-woman/nature-5'],thick=['orc-woman/fire-3','westerner-woman/mining-1']),man=dict(hunk=['wolfkin-man/two-handed-graceful-4','easterner-man/lore-2'],bara=['wolfkin-man/two-handed-heavy-5'],musclegut=['northerner-man/athletics-5','orc-man/smithing-5'],bear=['southerner-man/mining-3','northerner-man/crafting-1'],slender=['elf-man/animal-handling-1','easterner-man/two-handed-graceful-2'])); r=random.Random(11); SK=('revealing','skimpy','skintight','body-hugging')
for g,T in(('woman',WO),('man',MO)):
    for b,*_ in T:
        c=[i for i in R if f'-{g}/' in i and '/thrall-' not in i and new.get(i,R[i]['body'])==b and splash(i) and any(s in str(R[i].get('clothingFamily')) for s in SK)]
        if b=='mature' and g=='woman': c=[i for i in c if look(i)=='MATURE'] or [i for i in R if '-woman/' in i and new[i]=='mature' and look(i)=='MATURE']
        if b in('toned','muscular') and g=='woman': c=[i for i in c if build(i)==b.upper() and os.path.exists(f'raw/toned2/{nm(i)}.txt') and 'COVERED' not in open(f'raw/toned2/{nm(i)}.txt').read()]
        if b=='toned':   # the 24 biggest arms by toned3.py, for the designer to name any Muscular one
            sc=lambda i:(lambda q:sum(map(int,q)) if all(x.isdigit() for x in q) else 0)(open(f'raw/toned3/{nm(i)}.txt').readline().split()) if os.path.exists(f'raw/toned3/{nm(i)}.txt') else 0
            MORE[b]=sorted([i for i in R if new.get(i)=='toned' and sc(i)],key=lambda i:(-sc(i),i))[:24]
        r.shuffle(c); e=EX[g].get(b,[]); e=[i for i in e if new.get(i,R[i]['body'])==b]
        for i in c:
            if len(e)<2 and i not in e and i.split('-')[0] not in [j.split('-')[0] for j in e]: e.append(i)
        EX[g][b]=e
if OUT:
    from PIL import Image
    D={}
    for g,T in(('women',WO),('men',MO)):
        s=g[:-2]+'an'; m,t=cnt[s,'merc'],cnt[s,'thrall']; D[g]=[]
        for b,n,see,tell,p in T:
            P=[]
            for i in EX[s][b]:
                f=f"{b}-{i.replace('/','-')}.webp"; im=Image.open(splash(i)).convert('RGB'); im.thumbnail((760,1140),Image.LANCZOS); im.save(OUT+'/'+f,quality=86); P.append([f,R[i]['name'],im.width,im.height])
            more=[]
            for i in []:   # the candidates' list is off the page (the designer: "for toned/muscular, no need to do anything then.")
                f=f"more-{i.replace('/','-')}.webp"; im=Image.open(splash(i)).convert('RGB'); im.thumbnail((760,1000),Image.LANCZOS); im.save(OUT+'/'+f,quality=84); more.append([f,R[i]['name'],im.width,im.height])
            D[g].append(dict(more=more,id=b,n=n,see=see,tell=tell,pics=P,merc=[m[1][b],m[2][b],m[0],sum(m[2].values())],thrall=[t[1][b],t[2][b],t[0],sum(t[2].values())]))
    json.dump(D,open(OUT+'/data.json','w'),ensure_ascii=False)
def tab(g,T): return '| Body | What you see | How to tell it apart | Words for the painter |\n|---|---|---|---|\n'+'\n'.join(f'| **{n}**{f" (`{b}`)" if n.lower()!=b else ""} | {s} | {d} | "{p}" |' for b,n,s,d,p in T)
def mv(k): t,a,n=cnt['woman',k]; return [(b,a[b],n[b],pc(a[b],t),pc(n[b],sum(n.values()))) for b in ORD['woman']]
doc=f'''# The body types: what each one looks like

**The core document for bodies: the men's 8 and the women's 8, one definition each (E-0710, D-1103 points 3575 to 3584 and after). How many of each: the locked target table, [body-shares.md](body-shares.md).** Pages that name a body (unit-art.md, the art tables, the icons, the game's `BODY_LOOK`) follow this one.

A body is what a stranger sees first, before clothes and face. Every merc and thrall has exactly one. It has no effect in a fight; it is a trait on the card, and events may ask for it.

**How to choose one**

- Go by the picture: what is the first thing you notice?
- **Mature goes first.** If the face clearly shows age, the body is Mature, whatever the figure.
- Then softness: a woman who is chubby all over is Plump; a man with a belly is Beefy, Burly or Chubby.
- Then clear muscle: for a woman, defined abs and visible muscle on arms and legs are Muscular, only a hint of muscle is Toned. Then what is largest: the bust is Voluptuous, the thighs are Thick.
- Everybody is a grown adult and attractive in every body. No body is a joke.

## Women

{tab('woman',WO)}

**Athletic is gone:** its women are Toned, a few Muscular. **The old Thick was described with a soft, heavier body:** that is Plump now. Thick is full thighs and wide hips with a flat stomach, as drawn on the Orc fire-burst leaper and the European ore-sledge hauler ("borderline thick which is good enough"; thicker tests were "too thick").

## Men

{tab('man',MO)}

Rules that stay in [unit-art.md](unit-art.md): the mix by race, body hair, the bulge, heights, no mature catkin or wolfkin men and very few mature dragonkin men. Women have no such limit.

'''
def sh(g,T):
    m,t=cnt[g,'merc'],cnt[g,'thrall']; M,H_=sum(m[2].values()),sum(t[2].values()); G=dict(woman=dict(curvy='38%',slender='29%',voluptuous='23%',toned='8%',muscular='about 0',mature='not counted',plump='0',thick='1%'),man=dict(hunk='24%',bara='24%',musclegut='22%',bear='14%',chubby='0',lean='6%',slender='5%',mature='6%'))[g]
    return f"| Body | Key | {'NIKKE' if g=='woman' else 'Live A Hero'} | **Target share** | Mercs before | Mercs, target | Thralls before | Thralls, target |\n|---|---|---|---|---|---|---|---|\n"+'\n'.join(f'| **{n}** | `{b}` | {G[b]} | **{pc(m[2][b],M)}** | {m[1][b]} | {m[2][b]} | {t[1][b]} | {t[2][b]} |' for b,n,*_ in T)
shares=f'''# Body shares: the locked target table

**READ [body-types.md](body-types.md) FIRST: the core document says what each body looks like and how to tell it from the next. This page only says how many of each. LOCKED by the designer on 2026-12-29** ("first lock the target table first, so that other sessions can pick i tup"; "the table should LINK to the core body type document so they have to read it"; E-0710).

**For any new work** (events' people, envoys, new mercs and thralls): use the **target share** column. It counts all races together; a race may lean its own way ([unit-art.md](unit-art.md) section 9) as long as the whole comes out here. Machine copy: `body-shares.json`.

**The state of the character table:** it holds these shares since 2026-12-29 (E-0710). Nobody changes a merc's or a thrall's body without the designer's word.

## Women

{sh('woman',WO)}

Before, 179 mercs and 127 thralls were Athletic: gone, now Toned or Muscular (labels only, no new pictures). The Mature women are 20 new people, 12 mercs and 8 thralls; nobody is replaced. Who changes to what: `body/final.json` in E-0710.

## Men

{sh('man',MO)}

Changed by the designer later the same day: Slender is **4.8%** ("slender should lean heavily towards elves and humans, not orcs or dragonkins or the furries. slender is like bishounen after all."; "ok just make it 4.8%"), Hunk is what it always was ("1% put back to hunk"; "so that hunk one doesnt change"), Chubby 2%, and Beefy, Burly and Lean share the rest equally.

**By people:** Slender men are nearly always elves and humans; make no new Slender orc, dragonkin, catkin or wolfkin. Lean men are mostly human too, "but the non humans can have too": about 7 in 10 are elves or humans.
'''
open('../../docs/design/body-shares.md','w').write(shares)
json.dump({'read first':'docs/design/body-types.md','locked':'2026-12-29',**{g:{b:round(100*cnt[g,'merc'][2][b]/sum(cnt[g,'merc'][2].values()),1) for b,*_ in T} for g,T in(('woman',WO),('man',MO))}},open('../../docs/design/body-shares.json','w'),indent=1)
open('../../docs/design/body-types.md','w').write(doc); print({g:{b:[R[i]['name'] for i in e] for b,e in EX[g].items()} for g in EX})
