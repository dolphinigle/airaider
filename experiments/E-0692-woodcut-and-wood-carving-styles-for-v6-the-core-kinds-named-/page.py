# page.py: the woodcut styles page and its pictures -> /mnt/work/airaider/airaider-splash/pages/woodcuts/
import os, glob, numpy as np
from PIL import Image
from scipy import ndimage as nd
O='/mnt/work/airaider/airaider-splash/pages/woodcuts/'; os.makedirs(O+'i',exist_ok=True); R=glob.glob('../E-0690-*/raw/pics')[0]+'/'; C='../../docs/img/concept-art/'
def put(k,im,w,q=86): im=im.convert('RGB'); im=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS) if im.width>w else im; im.save(f'{O}i/{k}.webp',quality=q)
def trim(f): im=Image.open(f).convert('RGB'); m=np.asarray(im).min(2)<215; r,c=np.where(m.any(1))[0],np.where(m.any(0))[0]; return im.crop((c[0],r[0],c[-1]+1,r[-1]+1))
def sepia(f): # toned to Morale's measured ink (E-0690 mock/assets.py)
    im=trim(f); x=np.asarray(im).astype(float); m=x.min(2)<215; d=255-x; ink=np.array([.700,.577,.453])*255; return Image.fromarray(np.clip(255-d*((255-ink)/d[m].mean(0)),0,255).astype('u1'))
def printed(f,inks,s=.27,paper=(246,234,208)): # E-0675 mock/parts.py woodcut(): three inks over the strokes, here laid on the paper at strength s
    d=np.asarray(Image.open(f).convert('L').resize((1500,1000),Image.LANCZOS)).astype(float); rn=np.random.RandomState(4); n=np.stack([nd.gaussian_filter(rn.randn(*d.shape),70) for _ in range(3)]); n/=n.std((1,2),keepdims=True); c=np.array(inks)[n.argmax(0)].astype(float); a=((255-d)/255*s)[...,None]; return Image.fromarray((np.array(paper)*(1-a)+np.array(paper)*c/255*a).clip(0,255).astype('u1'))
for k in ('gate','dog','road'): put('s-'+k,sepia(R+f'goth-{k}.png'),1100)
put('s-scene',sepia(R+'mural-e.png'),1300); put('c-scene',trim(R+'goth-colour.png'),1300); put('c-tug',trim('raw/pics/col-tug.png'),1500); put('c-divider',trim('raw/pics/col-divider.png'),1500)
G=((74,98,44),(150,98,26),(104,58,30)); F=((150,52,28),(176,112,20),(84,60,44)); B=((60,84,110),(140,96,30),(96,58,40))
def corner(f,inks,s=.27): # the ink alone on clear ground, so it lies on any sheet
    d=np.asarray(Image.open(f).convert('L')).astype(float); rn=np.random.RandomState(4); n=np.stack([nd.gaussian_filter(rn.randn(*d.shape),70) for _ in range(3)]); n/=n.std((1,2),keepdims=True); Image.fromarray(np.dstack([np.array(inks)[n.argmax(0)],(255-d)*s]).astype('u1'),'RGBA').save(f'{O}i/{os.path.basename(f)[:-4]}-ink.webp',quality=86)
for k,i in (('smithy',F),('cookhouse',G),('library',B)): put('b2-'+k,Image.open(f'raw/pics/bg2-{k}.png'),900); corner(f'raw/pics/bg2-{k}.png',i)
corner('raw/pics/bg-smithy.png',F)
for k,i in (('smithy',F),('cookhouse',G),('library',B)): corner(f'raw/pics/tl-{k}.png',i)
for k,i in (('smithy',F),('cookhouse',G),('library',B)): put('b-'+k,Image.open(f'raw/pics/bg-{k}.png'),900); put('p-'+k,printed(f'raw/pics/bg-{k}.png',i),1200)
put('b-farm',Image.open(glob.glob('../E-0675-*/raw/pics/wc-farm.png')[0]),900); w=Image.open(C+'paper/art-on-paper-wolf.jpg'); put('b-merc',w.crop((60,0,w.width,w.height)),900,90)
put('b-merc2',Image.open('../../v6/paper-drawings/wolfkin-man/smithing.webp'),900)
t=Image.new('RGB',(53*62,226),'#f6ead0')
for n,f in enumerate(sorted(glob.glob(C+'building-strips/*.webp'))):
    s=Image.open(f).convert('RGB'); k=n*6//53; c=s.crop((k*112,0,k*112+112,s.height)); c=c.resize((56,round(56*c.height/112)),Image.LANCZOS)
    for y in range(0,226,c.height): t.paste(c,(n*62+3,y))
put('w-all',t,3300,88)
r=Image.new('RGB',(4*5*70,300),'#f6ead0'); x=0
for kind in ('merc','thrall','captive','relic'):
    for q in ('common','uncommon','rare','epic','legendary'):
        s=Image.open(f'{C}merc/strips/{kind}-{q}.webp').convert('RGBA'); s=s.resize((54,round(54*s.height/s.width)),Image.LANCZOS)
        for y in range(0,300,s.height): r.paste(s,(x+8,y),s)
        x+=70
put('w-people',r,1400,90); put('n-news',Image.open(C+'paper/style-newspaper-engraving.jpg'),1382,90)
ROWS={'smithy':('Smithy',[('Tools','+6'),('Iron','+4'),('Arms','+2')]),'cookhouse':('Cookhouse',[('Bread','+8'),('Stew','+5'),('Roast','+2')]),'library':('Library',[('Ink','−3'),('Books','−1'),('Prestige','+12')])}
facts=lambda k:f'<h4>{ROWS[k][0]}</h4>'+''.join(f'<p><span>{a}</span><b>{b}</b></p>' for a,b in ROWS[k][1])
sheet=lambda k,cap:f'<figure><div class="sheet" style="background-image:url(i/bg2-{k}-ink.webp)">{facts(k)}</div><img class="mul" src="i/b2-{k}.webp" alt="{ROWS[k][0]}: the drawing before printing"><figcaption>{cap}</figcaption></figure>'
duo=lambda k:f'background-image:url(i/bg2-{k}-ink.webp),url(i/tl-{k}-ink.webp);background-size:auto 100%,auto 78%;background-position:100% 100%,0 0'
shape=lambda w,h,cap:'<figure>'+''.join(f'<div class="sheet {c}" style="width:{w}px;height:{h}px;aspect-ratio:auto;background-image:url(i/{f}-ink.webp)">{facts("smithy")}</div>' for f,c in (('bg-smithy','cov'),('bg2-smithy','')))+f'<div class="sheet" style="width:{w}px;height:{h}px;aspect-ratio:auto;{duo("smithy")}">{facts("smithy")}</div>'+f'<figcaption>{cap}</figcaption></figure>'
H=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Woodcut styles</title>
<meta name="claude:search" content="Style guide for a fantasy management game's paper interface: vivid woodcuts in colour and sepia, faint background woodcuts, carved wood strips and the newspaper's engravings, each with samples, its use and whether it is finished. A person compares the samples and settles the styles.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700;900&display=swap">
<style>:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#f6ead0;color:#33200f;font:17px/1.55 Merriweather,Georgia,serif}}
main,header,.top{{max-width:1240px;margin:auto;padding:0 20px}}h1{{font-size:44px;line-height:1.1;margin:36px 0 10px}}h2{{font-size:32px;line-height:1.15;margin:0 0 6px;color:#7a1f14}}h3{{font-size:20px;margin:28px 0 10px}}h4{{font-size:26px;margin:0 0 8px}}
section{{padding:44px 0;border-top:3px solid #7a5a36}}img{{display:block;max-width:100%;height:auto}}figure{{margin:0}}figcaption{{font-size:15px;margin-top:8px}}.mul{{mix-blend-mode:multiply}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:end}}.three{{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}}.st{{display:inline-block;font-weight:700;font-size:15px;padding:3px 12px;border-radius:14px;background:#2f6b34;color:#fff}}.st.no{{background:#a3231a}}.st.q{{background:#8a5a00}}
table{{border-collapse:collapse;width:100%;margin:22px 0 40px}}td,th{{text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid #b59768;vertical-align:top}}
.sheet{{background-size:auto 100%;background-repeat:no-repeat;background-position:100% 100%;border:2px solid #b59768;border-radius:6px;padding:18px 20px;aspect-ratio:3/2;margin-bottom:12px;text-shadow:0 0 2px #fffef8,0 0 4px #fffef8,0 0 7px #fffef8,0 0 11px #fffef8}}.sheet p{{display:flex;justify-content:space-between;margin:0;padding:5px 0;border-bottom:1px solid #b5976880}}
.cov{{background-size:cover}}.shapes{{display:flex;gap:22px;align-items:start}}.shapes figure{{flex:none}}.shapes figcaption{{max-width:240px}}.shapes .sheet{{padding:12px 16px}}.shapes h4{{font-size:22px;margin:0 0 4px}}.q li{{margin:10px 0}}.scroll{{overflow-x:auto}}.scroll img{{max-width:none}}@media(max-width:760px){{.two,.three{{grid-template-columns:1fr}}h1{{font-size:34px}}}}</style></head><body>
<header><h1>Woodcut and wood carving styles</h1><p>Four kinds for the whole game. The newspaper keeps one of its own.</p>
<table><tr><th>Name</th><th>Where</th><th>Style</th><th>Status</th></tr>
<tr><td><b>Vivid Woodcut, colour</b></td><td>Decoration that works as UI: dividers, the tug of war</td><td>Late Gothic book woodcut, hand-coloured</td><td><span class="st">Style settled</span></td></tr>
<tr><td><b>Vivid Woodcut, sepia</b></td><td>Plain decoration, empty space</td><td>The same, in one light brown ink</td><td><span class="st">Style settled</span></td></tr>
<tr><td><b>Background Woodcut</b></td><td>Faint, behind the facts: unit pages, production buildings</td><td>The merc card's fine airy line drawing with long curving plants. Mercs get an animal, buildings their things</td><td><span class="st">Mercs settled</span> <span class="st no">Buildings: 3 of 53</span></td></tr>
<tr><td><b>Wood Carving</b></td><td>The narrow strip beside a picture or a row</td><td>Cream ornament cut from a coloured ground</td><td><span class="st">Done</span></td></tr>
<tr><td><b>Newspaper Engraving</b></td><td>The newspaper only</td><td>Fine pen lines, a full scene in a box</td><td><span class="st">Style settled</span> <span class="st no">Pictures: about 350 to draw</span></td></tr></table></header><main>
<section><h2>Vivid Woodcut</h2><p>One style, two inks: the same drawing, coloured where it works as UI, sepia where it only decorates.</p><div class="two"><figure><img class="mul" src="i/c-scene.webp" alt="The company at table, coloured"><figcaption>Colour</figcaption></figure><figure><img class="mul" src="i/s-scene.webp" alt="The same scene in sepia"><figcaption>Sepia</figcaption></figure></div>
<h3>Colour, as UI</h3><figure><img class="mul" src="i/c-tug.webp" alt="Tug of war, coloured"><figcaption>The tug of war on Terror</figcaption></figure><br><figure><img class="mul" src="i/c-divider.webp" alt="Farmland turning into industry"><figcaption>A divider: Farmland on one side, Industry on the other</figcaption></figure>
<h3>Sepia, as decoration</h3><div class="two"><figure><img class="mul" src="i/s-gate.webp" alt="Guard asleep at the gate"><figcaption>"All is well"</figcaption></figure><div><figure><img class="mul" src="i/s-dog.webp" alt="Dog asleep at the hearth"><figcaption>Under a short list</figcaption></figure><br><figure><img class="mul" src="i/s-road.webp" alt="Empty road"><figcaption>Next week, no event</figcaption></figure></div></div></section>
<section><h2>Background Woodcut</h2><p>Printed faint in three inks, so the facts are read first.</p><div class="two" style="align-items:start"><figure><img src="i/b-merc.webp" alt="The wolfkin's paper behind a merc's facts"><figcaption>The merc card: the style to follow</figcaption></figure><figure><img class="mul" src="i/b-farm.webp" alt="Ox and plough"><figcaption>The Farm's, accepted: already drawn with the merc card's own recipe</figcaption><br><img class="mul" src="i/b-merc2.webp" alt="A merc's drawing before printing" style="max-width:62%"><figcaption>A merc's drawing (wolfkin, Smithing) before it is printed faint, to compare with the three below</figcaption></figure></div>
<h3>The style</h3><ul class="q"><li><b>Line:</b> a fine old woodcut: clear, confident, even lines.</li><li><b>Paper:</b> open and airy. Most of the sheet is empty, nothing is filled in dark.</li><li><b>Layout:</b> one large, simple subject at the right, and plants in long, elegant curves.</li><li><b>Print:</b> faint, in three muted inks mixed over the lines.</li><li><b>Subject:</b> changes with the page. A merc has an animal; a building has the things used there.</li></ul>
<h3>Production buildings, without animals</h3><p>Above: on the sheet. Below: the drawing itself.</p><div class="three">{sheet('smithy','Anvil, forge and bellows')}{sheet('cookhouse','Pot, fish and bread')}{sheet('library','Books, candle and globe')}</div>
<h3>Two woodcuts, in two corners</h3><p>The same three sheets with a second, lighter woodcut at the upper left.</p><div class="three">{''.join(f'<div class="sheet" style="{duo(k)}">{facts(k)}</div>' for k in ROWS)}</div>
<h3>Different screen shapes</h3><p>Top row: plants on every side, as before. They get cut off when the sheet changes shape. Middle row: everything grows from the lower right corner, which stays put; a wider sheet only gets more empty paper. Bottom row: two woodcuts, each pinned to its own corner.</p><div class="scroll"><div class="shapes">{shape(363,242,'Normal sheet')}{shape(550,215,'Wide sheet (ultrawide screen)')}{shape(240,290,'Tall sheet (Steam Deck)')}</div></div></section>
<section><h2>Wood Carving</h2><p>All 53 buildings have their own, each in six tier colours. Mercs, thralls, captives and relics have theirs in the rarity colours. Nothing to change.</p><h3>Buildings</h3><div class="scroll"><img src="i/w-all.webp" alt="The 53 buildings' carved strips"></div><h3>Mercs, thralls, captives, relics</h3><img src="i/w-people.webp" alt="Carved strips for people and relics in five rarities"></section>
<section><h2>Newspaper Engraving</h2><p>Stays in the newspaper. Many more are needed, so the game picks adverts and small news at random and they rarely repeat. About 200 adverts, 100 pieces of unrelated small news and 50 large pictures for weeks with no events.</p><img src="i/n-news.webp" alt="The newspaper's engravings"></section>
</main></body></html>'''
open(O+'index.html','w').write(H); print(sum(os.path.getsize(f) for f in glob.glob(O+'i/*'))//1024,'KB',len(glob.glob(O+'i/*')))
