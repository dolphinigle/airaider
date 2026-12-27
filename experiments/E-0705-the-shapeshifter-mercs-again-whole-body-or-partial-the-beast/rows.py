"""The accepted shapeshifters into the unit table (E-0564 rows): python3 -B rows.py   (writes; run again changes nothing)
48 mercs: name, twist and `transform` as drawn, new fields `form` (animal | feral | anthro | partial) and `animal`; the 49th merc (werewolf); 24 thralls in rows/thrall-melee-natural-or-beast.json."""
import json,glob,os
import groups, thrall_splashes as TS
T0=glob.glob('../E-0564-*/tables')[0]; C=json.load(open('concept.json'))
FORM=lambda k:'partial' if k in C['partial'] else 'anthro' if k in C['beast-person'] else 'feral' if k in C['feral anthro'] else 'animal'
F={ # the form as drawn
'northerner-man-1':'a real, huge golden-brown bear with dark claws and amber eyes, the bear-claw necklace round its neck',
'northerner-man-2':'a tall, handsome, muscular grey werewolf with a thick dark ruff, long black claws, a bushy tail and bright yellow-green eyes, upright in his own open grey coat',
'northerner-man-3':'a real, tall white stag with sweeping silver antlers and icy blue eyes',
'northerner-man-4':'a feral boar beast, huge and hunched: a real boar\'s head, great curved tusks, bristling dark fur and hooves, the rags of his red trousers still on him',
'westerner-man-3':'a feral sabre-tooth beast, huge and hunched: a real sabre-tooth cat\'s head, two giant fangs, shaggy tawny fur and long claws, the shreds of his grey coat still on him',
'westerner-man-4':'a feral wolverine beast, huge and hunched: a real wolverine\'s head, shaggy dark umber fur with a pale stripe along each flank and long hooked claws, the rags of his clothes still on him',
'easterner-man-1':'himself with white fox ears, nine great white tails, clawed hands full of pale fire and fangs',
'easterner-man-2':'a feral white tiger beast, huge and hunched: a real tiger\'s head, black-striped white fur and heavy claws, the rags of his scarf and loincloth still on him',
'easterner-man-3':'himself with great black raven wings and black talons for hands and feet',
'easterner-man-4':'a real, big black panther with glossy fur and cool green eyes, the dusty-gold sash round its neck',
'southerner-man-2':'a real, huge slate-grey water buffalo with wide curved horns, the green rope belt round its neck',
'southerner-man-4':'a feral shark beast, huge and hunched: a great white shark\'s head with jagged teeth, grey hide, a tall back fin and a shark\'s tail, the rags of his blue breeches still on him',
'elf-man-2':'a real, huge black hound with short glossy fur and glowing amber eyes, the silver-buckled collar round its neck',
'elf-man-3':'a feral stag beast, huge and hunched: a real stag\'s head, giant white antlers, glowing white eyes and dark fur, the rags of his green robe still on him',
'elf-man-4':'himself with great curled ram horns and shaggy tan goat legs with dark hooves',
'orc-man-1':'a feral black wolf beast, huge and hunched: a real wolf\'s head, thick black fur, long claws and burning yellow eyes, the rags of his clothes still on him',
'orc-man-3':'a real, big ram with thick silver wool and great curled black horns, the copper velvet waistcoat still on it',
'northerner-woman-1':'a real, huge brown elk with great antlers, the cream apron tied round its neck',
'northerner-woman-2':'a real, big lynx with spotted red-brown fur and long black ear tufts, the studded strap round its neck',
'northerner-woman-3':'a real white ermine as big as a wolf, long and slim, with small sharp teeth, the coral ribbon round its neck',
'northerner-woman-4':'herself with great white owl wings and black talons for feet',
'westerner-woman-1':'a real, big red fox with a huge white-tipped tail, the blue sash of bells round its neck',
'westerner-woman-2':'a real, big ram with thick golden fleece and great curled golden horns, the blue ribbon round its neck',
'westerner-woman-3':'herself with branching silver antlers, long white doe\'s ears and slim legs with dark hooves',
'westerner-woman-4':'a real, huge brown bear, the green ribbon round its neck',
'easterner-woman-1':'herself with tall silver fox ears, one enormous silver fox tail, long dark claws and fangs',
'easterner-woman-2':'herself from the waist up with fangs and slit eyes, a giant, glossy black serpent from the waist down',
'easterner-woman-3':'herself, feral: orange striped fur on arms, shoulders and legs, tiger\'s ears, a long tail, great clawed paws and fangs, her own face',
'southerner-woman-1':'a real, big golden lioness, the wooden whistle round its neck',
'southerner-woman-2':'herself with black panther\'s ears, a long black tail, gold-tipped claws and fangs',
'southerner-woman-3':'herself, feral: sharp fins along arms and back, blue-green scales on arms and legs, webbed claws, a long finned tail and shark\'s teeth, her own face',
'southerner-woman-4':'a real, big spotted hyena with a bristling mane, the bead collar round its neck',
'elf-woman-1':'a real, big snow leopard with smoke-grey spots and a long thick tail, the silver anklet round one paw',
'elf-woman-2':'a real, big tawny lioness, the coral cloth round its neck',
'elf-woman-3':'a real, big black wolf, the green felt cap still on its head',
'elf-woman-4':'a real, big, bristly dark-red boar with curved tusks, the bristle-fur collar round its neck',
'orc-woman-1':'a real, huge black ox with great horns, the green belt round its neck',
'orc-woman-2':'herself, feral: a spotted mane down her back, big round ears, spotted fur on arms and legs, long hooked claws and fangs, her own face',
'orc-woman-3':'herself, feral: shaggy black and silver fur on arms, shoulders and back, a striped tail, huge pink-painted claws and fangs, her own face',
'orc-woman-4':'herself, feral: a mane like flame, bear\'s ears, huge shaggy bear\'s arms with great clawed paws and fangs, her own face'}
R={k:dict(v) for k,v in C['rows changed'].items()}
for k,v in R.items(): F[k]=v['transform']
TW={'easterner-man-1':'A pleasant Korean nobleman who grows the nine tails of a white fox and never stops smiling.','easterner-man-2':'A scowling Chinese outlaw who turns into a great white tiger and carries lost sheep home.','easterner-man-3':"A blunt Japanese mountain-pass watcher with a raven's wings who trusts no traveller's tale.",'elf-man-4':'A lusty, laughing elf who grows a satyr\'s horns and goat legs and flirts before every fight.','northerner-woman-4':"An aloof Nordic noble who spreads a snow owl's wings and descends without a sound.",'westerner-woman-3':"A quiet Roman seeress who grows a white doe's antlers and never explains the curse.",'easterner-woman-1':"A tender, teasing Chinese who grows a silver fox's tail and claws to protect her companions.",'easterner-woman-2':'An unknowable Japanese wanderer who becomes a black serpent from the waist down when the fighting starts.','southerner-woman-2':"A sultry Desert court spy who grows a black panther's ears, tail and claws when she strikes."}
animal=lambda t,n:(lambda a:a if isinstance(a,str) else a[0])(groups.A[t][n])
WOLF=dict(kind='merc',group='melee-natural-or-beast',job='Beast form (Melee fighting style)',id='melee-natural-or-beast-5',name='Nordic werewolf raider',archetypeFamily='wild barbarian',twist='A wild Nordic raider who becomes a giant wolf at the full moon and never fights the change.',personality='wild, hungry, loud, fearless',expression='a hungry, sideways grin',face='a Nordic face with wind-burned fair skin, broad high cheekbones and a strong straight nose; long wild ash-brown hair shaved at the sides, a full ash-brown beard, pale ice-blue eyes',body='bara',bodyText='a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs; blue rune tattoos down one arm',mark='rune: blue rune tattoos down one arm',heightCm=189,bulge='none',clothingFamily='non-revealing, plain',clothingSubtype='ragged',clothes='a torn grey wool shirt, a dark wolfskin mantle, a wide studded hide belt, rough dark brown trousers, fur-topped boots',palette=[['wolf grey','#6f7278'],['dark brown','#3f2d22'],['rune blue','#3c6fa8']],kit='bare fists',variant='werewolf',work='Survival: hunts in the snowy woods at night and brings back the biggest stag',heritage='nordic',skin='fair, weathered',dress='northern',bodyHair='standard',form='feral',animal='Wolf',transform="a feral werewolf, huge and hunched: a real wolf's head, thick dark grey fur, long claws, a bushy tail and burning yellow eyes, the rags of his trousers and belt still on him")
# thralls: personality | expression | height | palette | clothesKind | restraintWeight | form
TH={
'northerner-man-1':('gentle, shy, patient, generous','a shy smile under his beard',189,'grey wool #8a8c90,snow white #e6e8ea,rust iron #6b5348','rags','light','a real, huge polar bear, the iron collar round its neck'),
'northerner-man-2':('remorseful, quiet, humble, dutiful','lowered, sorrowful eyes',182,'monk brown #6a4a30,rope tan #b79b6c,dark iron #45464a','rags','middle',"a feral bison beast, huge and hunched: a real bison's head, black horns and dark shaggy wool, broken chain ends on his cuffs, the rags of his robe still on him"),
'westerner-man-1':('sly, quick, cheeky, watchful','a crooked grin with one brow up',180,'moss green #5f6f3a,worn brown #6b4a31,iron grey #7b7e83','worn-out','middle',"a feral grey wolf beast, huge and hunched: a real wolf's head, shaggy grey fur and long claws, the rags of his vest and trousers still on him"),
'westerner-man-2':('proud, stern, unbending, brave','a hard commanding stare, chin high',182,'dented bronze #a5793b,faded red #9a4038,iron grey #6d6f75','worn-out','middle',"himself with great brown eagle's wings, and feathered arms ending in talons"),
'easterner-man-1':('dazzling, vain, playful, tireless','a bright stage smile, eyes wide',178,'stage red #b23a33,peacock blue #1f6f8c,gold #d0a546','worn-out','light',"himself with a huge peacock's tail fanned behind him and feathered arms and feet with long claws"),
'easterner-man-2':('jolly, greedy, friendly, unhurried','a merry, squinting laugh',179,'cotton white #e5e0d3,straw #c9a861,soot black #2f2d2c','rags','middle','a real, big black moon bear with a white moon on its chest, the straw-rope collar round its neck'),
'southerner-man-1':('silent, cold, exact, patient','a still, unreadable stare',181,'dark red #7d2a26,bead white #e8e2d2,iron grey #6f7277','rags','very light','a tall, handsome, lean and muscular leopard-man with golden spotted fur, in his own red hip cloth and beads'),
'southerner-man-2':('devoted, steady, formal, brave','a steady gaze over a proud moustache',184,'saffron #d28f2c,deep green #2f6b48,iron grey #66696e','worn-out','heavy','a huge, handsome, massively muscled rhinoceros-man with thick grey hide and one great horn, in his own green sash'),
'elf-man-1':('kind, tender, apologetic, hopeful','a soft, worried smile',184,'cream linen #e6dcc2,leaf green #6f9a5c,rough hide #8a6744','rags','very light','a real white unicorn with a long spiral horn, the green scarf round its neck'),
'elf-man-2':('sleepy, dry, unhurried, unbothered','half-shut eyes in the middle of a yawn',179,'dusty black #38363a,ash grey #a3a5a6,sleepy yellow #d4b440','worn-out','light',"a feral lynx beast, huge and hunched: a real lynx's head, long tufted ears, silver spotted fur and long claws, the shreds of his black coat still on him"),
'orc-man-1':('fatherly, calm, tireless, warm','a calm, warm smile',192,'mammoth brown #5d4029,rough hide #8b6b48,iron grey #6b6e73','worn-out','heavy','a real, giant woolly mammoth with long curved tusks, the broken chain hanging from the collar round its neck'),
'orc-man-2':('cruel, sneering, loud, fearless','a wide, nasty sneer',192,'swamp black #2c2f2a,crooked hide #6e5334,poison yellow #c8c03a','rags','heavy',"a feral giant lizard, huge and hunched: a real monitor lizard's head, a forked tongue, dark green scales, long claws and a heavy tail, broken chain ends and the rags of his loincloth still on him"),
'northerner-woman-1':('steady, wise, dry, protective','a calm, measuring look with half a smile',170,'faded blue #5a7c9c,wide-belt brown #6b4a32,frost white #e3e8ea','worn-out','light','a real, big white wolf, the blue scarf round its neck'),
'northerner-woman-2':('dazzling, dramatic, demanding, warm','a radiant stage smile, chin lifted',170,'faded crimson #a5323c,flame gold #e09a35,dark red #6a1c22','worn-out','light',"herself with great flaming red and gold wings for arms and a firebird's long tail feathers"),
'westerner-woman-1':('strict, exact, proud, disciplined','a cool look down her nose',171,'practice black #2b2a2e,stocking grey #8c8c92,ribbon black #17161a','worn-out','very light',"herself with great glossy black swan's wings and black feathers over her shoulders"),
'westerner-woman-2':('serene, gentle, forgiving, immovable','a peaceful smile with soft eyes',170,'linen white #ece6d8,rope tan #b99c6b,feather brown #8a6238','worn-out','middle','a real, huge griffin, half eagle and half lion, the white veil round its neck'),
'easterner-woman-1':('grumpy, blunt, dutiful, secretly kind','a sour frown with one raised brow',162,'padded grey #7f8286,cord red #a8322d,wide black #2b2a2c','worn-out','light','a real, huge guardian lion with a curled golden mane, the red cord round its neck'),
'easterner-woman-2':('sweet-voiced, clinging, jealous, patient','a smile far too sweet, eyes wide',169,'faded violet #76628f,thread red #b02a37,sash black #29262d','worn-out','very light',"herself with four long black spider's legs growing from her back"),
'southerner-woman-1':('bright, restless, friendly, competitive','a wide, breathless grin',175,'sun yellow #dcae32,dark iron #55575c,dust tan #b8956a','rags','light','a real cheetah, the yellow headband round its neck'),
'southerner-woman-2':('cold, exact, greedy, patient','a thin smile with narrowed eyes',170,'dark sand #a5875c,shawl black #26242a,vial green #4f9a5a','worn-out','middle',"herself, feral: black armour plates over arms, shoulders and legs, two great pincers and a huge scorpion's tail over her head, her own face with fangs"),
'elf-woman-1':('mouthy, daring, stubborn, quick','a daring smirk, chin up',168,'shirt grey #8f9194,torn brown #6d4e35,apple red #b53a30','rags','light','a real tawny puma, the iron collar round its neck'),
'elf-woman-2':('dreamy, forgetful, gentle, curious','a faraway smile, huge soft eyes',173,'cream linen #e9e0c8,moth green #a9c79a,cloth grey #9a9a98','worn-out','very light','herself with great pale green moth wings and feathery antennae'),
'orc-woman-1':('soft-hearted, clumsy, helpful, shy','a blushing, sorry smile',178,'patched blue #54749a,earth brown #6b4b34,iron grey #6f7277','rags','middle','herself, feral: long curved tusks, a stiff red mane, bristly arms and hooves, her own face'),
'orc-woman-2':('grand, theatrical, bossy, imaginative','a queenly look down at everybody',176,'snow fur #e8eaec,paper gold #d9b24a,ice blue #7fb2cc','rags','heavy',"herself, feral: two giant fangs, cat's ears, striped white fur on arms, shoulders and legs, great claws and a striped tail, broken chain ends, her own face")}
ADJ={'Nordic':('nordic','northern'),'Slavic':('slavic','northern'),'European':('european','western'),'Roman':('roman','western'),'Chinese':('chinese','eastern'),'Japanese':('japanese','eastern'),'Tribal':('tribal','southern'),'Indian':('indian','southern'),'Desert':('desert','southern')}
def save(f,d): open(f,'w').write(json.dumps(d,indent=1,ensure_ascii=False)+('\n' if os.path.exists(f) and open(f).read().endswith('\n') else ''))
def main():
    n=0
    for t in groups.A:
        f=f'{T0}/{t}/rows/melee-natural-or-beast.json'; d=[x for x in json.load(open(f)) if x['id']!=WOLF['id'] or t!='northerner-man']
        for x in d:
            k=f'{t}-{x["id"][-1]}'; x.update({a:b for a,b in R.get(k,{}).items()}); x['twist']=TW.get(k,x['twist']); x['form']=FORM(k); x['animal']=animal(t,int(x['id'][-1])); x['transform']=F.get(k,x['transform']); n+=1
            assert x['form'] in('anthro',) or k in F,k
        if t=='northerner-man': d.append(WOLF); n+=1
        save(f,d); O=[]
        for i in '12':
            k=f'{t}-{i}'; s=TS.T[k]; look,cl,ch=TS.A[k][:3]; g=t.split('-')[1]; p,e,h,pal,ck,rw,tr=TH[k]; hd=ADJ.get(s['people']); skin=look.split(' skin')[0]
            r=dict(kind='thrall',group='thrall-melee-natural-or-beast',job='Beast form (Melee fighting style of a combat thrall: a gladiator)',id=f'thrall-melee-natural-or-beast-{i}',name=s['name'],archetypeFamily=s['family'],twist=s['twist'],personality=p,expression=e,face=look,body=s['body'],bodyText=TS.BODY[g+' '+s['body']],mark='',heightCm=h)
            if g=='man': r['bulge']='none'
            r.update(clothingFamily='' if ck=='rags' else 'non-revealing, plain' ,clothingSubtype='' if ck=='rags' else 'worn-out',clothes=cl,palette=[c.rsplit(' ',1) for c in pal.split(',')],kit='bare hands',variant=s['animal'].lower()+' form',disposition=s['disposition'],before=s['before'],clothesKind=ck,restraintWeight=rw,restraint=ch,breaksChains=s['breaksChains'],form={'person':'anthro'}.get(s['type'],s['type']),animal=s['animal'],transform=tr)
            if hd: r.update(heritage=hd[0],skin=skin,dress=hd[1])
            O.append(r)
        save(f'{T0}/{t}/rows/thrall-melee-natural-or-beast.json',O); n+=2
    print(n,'rows')
main()
