"""title_page.py: the table of the title's eighteen beside their mercs -> airaider-data/title-people-page"""
import json, os, html; from PIL import Image
D='/mnt/work/airaider/airaider-data/title-people-page/'; os.makedirs(D,exist_ok=True); O='raw/title/'
R=[(5,'Korean tavern-song diva','Cooks with a frying pan','new','Blue flowered robe and pinned-up hair on the title. The merc has loose hair and a pink and white bodice.'),
(10,'Elf masked archivist','Sips wine in the tavern','new','No mask and loose hair on the title. The merc wears a white half-mask, purple gloves and a ponytail.'),
(12,'Catkin Salon hostess','Claps in the tavern','new','A purple dress on the title, an orange corset on the merc.'),
(17,'European spiked-flail shield bearer','Fights with a sword in the yard','new','Chainmail, a blue shield and a short sword on the title. The merc has spiked plate, a mace and a wooden shield.'),
(1,'Nordic violin maker','Hammers on the scaffold','ok','A cream blouse instead of a green top, and loose hair.'),
(7,'Elf harp-bow songstress','At the map table','ok','A plainer white dress, no feathers in her hair.'),
(13,'Wolfkin twin-falchion charger','Lifts a mug in the tavern','ok','Loose hair instead of a high ponytail.'),
(3,'Slavic bear hunter','Drinks in his chair on the lookout','ok','No war paint and no braids.'),
(4,'Tribal market singer','Stirs the pot','ok','Gold jewelry instead of beads.'),
(8,'Dragonkin greatsword smith','Breathes fire in the smithy','ok','His chest and crest are redder.'),
(16,'European pig keeper','Carries the apples','ok','No pink headscarf.'),
(15,'Japanese remorseful wandering swordsman','Splits a log','ok','Shorter, neater hair.'),
(2,'Orc mill-wheel pusher','Pulls the rope','ok','Only small differences.'),
(6,'Tribal war chieftain','Points at the map','ok','Only small differences.'),
(9,'Dragonkin nail-lacquer maker','Raises a cup of wine','ok','Only small differences.'),
(11,'Orc star hammersmith','Drinks in the tavern','ok','No gold circlet on the title.'),
(14,'Catkin snow leopard longhorn player','Plays the lute','ok','Only small differences.'),
(18,'Wolfkin white-maned swordsman','Fights in the yard','ok','Made from this painting, accepted today.')]
assert sorted(r[0] for r in R)==list(range(1,19))
def row(n,name,does,k,t):
    i=Image.open(f'{O}{n}.jpg'); s=i.width-900; a=i.crop((0,0,s-20,900)); b=i.crop((s,0,i.width,900)); a.resize((round(a.width*.62),558),Image.LANCZOS).save(f'{D}{n}-title.webp',quality=90); b.resize((558,558),Image.LANCZOS).save(f'{D}{n}-merc.webp',quality=90)
    return f'<article><div class="p"><img src="{n}-title.webp" width="{round(a.width*.62)}" height="558" alt="On the title: {html.escape(does)}"><img src="{n}-merc.webp" width="558" height="558" alt="The merc: {html.escape(name)}"></div><h3>{html.escape(name)}</h3><p><b>{does}.</b> {t}</p></article>'
S=lambda k:''.join(row(*r) for r in R if r[3]==k)
open(D+'index.html','w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The title's people and their mercs</title><style>
*{box-sizing:border-box}body{margin:0;background:#efe3c8;color:#2f1d13;font:18px/1.45 Georgia,serif}main{max-width:1500px;margin:auto;padding:24px 16px 60px}h1{font-size:32px;line-height:1.2;margin:0 0 8px}h2{font-size:25px;margin:40px 0 6px;padding-top:18px;border-top:2px solid #b99a6b}p{max-width:70ch;margin:0 0 14px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,440px),1fr));gap:30px 26px;margin-top:18px}.p{display:flex;gap:6px;height:270px;justify-content:flex-start}.p img{height:100%;width:auto;min-width:0;object-fit:cover}.p img:first-child{flex:0 1 auto;max-width:calc(100% - 200px)}.p img:last-child{flex:0 1 270px}h3{font-size:20px;margin:10px 0 2px}article p{margin:0;font-size:17px}
</style></head><body><main><h1>The title's people and their mercs</h1><p>All 18 people on the title screen were painted from a merc you can already get in the game. Left is the title, right is the merc.</p>
<h2>Dressed differently: four I'd make as new mercs</h2><p>Each would be a new person in the clothes from the title. The merc on the right stays as they are.</p><div class="g">'''+S('new')+'''</div><h2>Close enough</h2><p>The same person, with small differences.</p><div class="g">'''+S('ok')+'</div></main></body></html>')
