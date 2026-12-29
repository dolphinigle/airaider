"""Writes docs/design/particles.json, the one list of effects, and its tables in docs/design/particles.md. Change a row here, then from the repo's root: python3 experiments/E-0741-the-effects-of-v6-one-list-of-kinds-and-what-is-asked-on-roo/list.py"""
import json
# name | hint for the AI | what is seen moving | on: s sprites, p places and things | plays: a all the while, b burst, ab both | light | sound | colour | motion of the stand-in
K='''
# Fire and heat
flame|a torch, candle, campfire, anything on fire|flickering tongues and a warm light|sp|a|1|fire|#ff9a3c|flame
embers|glowing coals, a stirred fire, a forge|small glowing bits rise and go out|sp|ab|1|fire|#ff6a2a|rise
sparks|metal on metal or stone, a grindstone|bright bits fly and die at once|sp|ab|1||#ffd27a|burst
smoke|a pipe, incense, a fire just out, something smouldering|a slow plume that spreads|sp|a|0||#9b9b9b|plume
steam|hot food or drink, a kettle, a hot bath|white puffs, quick and soon gone|sp|a|0|steam|#eef2f5|plume
ash|a burnt or burning place|grey flakes sink slowly|p|a|0||#b0a59d|fall
lava|molten rock or metal|a breathing glow, slow blobs|p|a|1|lava|#ff5a1a|blob
heat|the air over a furnace, lava or desert|the picture behind wavers|p|a|0||#ffe3b8|waver
# Light
glow|something that is itself a light: a lantern, a lit window, a halo, a rune, a glowing plant or crystal|a steady light that breathes a little|sp|a|1||#ffc874|glow
rays|a beam of sun, moon or coloured light falling in|slanting light with dust floating in it|p|a|1||#fff1c4|beam
glint|treasure or a gem that is the point of the picture, never plain metal|a small star flashes here and there|sp|a|1||#fff4c2|twinkle
stars|a night sky, or little stars as magic or decoration|they twinkle|sp|a|1||#e8ecff|twinkle
# Water
ripples|a pool, pond, sea or basin that is still|light plays on the surface|p|a|0|water|#d9f2ff|ripple
flow|a stream, a river, a waterfall, a running tap or fountain|streaks run along with the water|p|a|0|water|#cfeeff|stream
spray|the foot of a waterfall, waves on rocks|white drops thrown up|p|a|0|water|#ffffff|fountain
drips|water, wax, honey, ink, slime or any liquid that drips|drops form, fall and land|sp|a|0|drips|#bfe3ff|drip
splash|a liquid that is hit, stirred, poured into or stepped in|drops leap up once|sp|b|0||#bfe3ff|burst
bubbles|soap, a brew, a bog, beer foam|they rise and pop|sp|a|0|bubbles|#d5f0ff|bubble
mist|fog over water, a cave or a graveyard floor|a pale band drifts low|p|a|0||#dfe8f0|band
# Cold
frost|ice or something icy|cold air sinks from it, tiny glitter|sp|a|0||#cfeeff|sink
snow|snow blown off something, or stirred|flakes whirl|sp|ab|0||#ffffff|fall
breath|breath that can be seen in the cold, never otherwise|a small puff, in and out|sp|a|0||#ffffff|puff
# Plants and animals
leaves|a tree, a bush, herbs being cut|leaves sail down|sp|ab|0||#9bb35a|fall
petals|flowers, a blossoming tree|petals sail down|sp|ab|0||#f4a9c8|fall
straw|hay, straw, grass, chaff|light stalks scatter|sp|b|0||#d8bf6a|fall
seeds|grain, rice, nuts, beans, beads|small hard bits bounce and roll|sp|b|0||#c9a25a|bounce
feathers|a bird, a pillow, feathered clothes shaken|they rock from side to side as they sink|sp|ab|0||#f3efe6|fall
hair|hair being cut, fur or wool being combed|tufts drift down|sp|b|0||#a9805a|fall
spores|mushrooms, pollen, rot|tiny dots float up|sp|a|0||#d7e38a|rise
fireflies|a meadow, reeds or a garden in the dark|tiny lights blink and wander|sp|a|1||#e6ff7a|wander
flies|bees, wasps, flies, gnats|dark dots buzz round one spot|sp|a|0|swarm|#2a2622|swarm
butterflies|butterflies, moths|two or three flutter about|sp|a|0||#e8944a|wander
birds|bats, crows or gulls far off|small dark shapes cross|p|a|0||#1f1f26|flock
# Dust and bits
dust|sweeping, beating, stamping, landing, an old dry place|a soft puff that settles|sp|ab|0||#cdb89a|puff
sand|dry sand that is poured, dug or blown|fine grains run and trail|sp|ab|0||#dcbc7c|fall
earth|digging, mud, a plant pulled up|clods jump and fall back|sp|b|0||#6b4a2e|bounce
flour|flour, powder, salt, sugar, chalk|a white cloud|sp|b|0||#fbf7ee|puff
wood chips|an axe, saw, plane or knife on wood|chips and curls fly off|sp|b|0||#c98f52|bounce
stone chips|a pick or chisel on rock|chips fly off|sp|b|0||#9a958c|bounce
grit|a cracked ceiling, a leaning wall, a loose rock heap|a little falls now and then|p|a|0||#8a7f72|drip
shards|glass, pottery or ice that breaks|sharp bits fly and fall|sp|b|0||#cfe9f2|bounce
threads|cloth, yarn, lace or rope being cut, torn or shaken|short ends float down|sp|b|0||#c86a7a|fall
paper|loose pages, cards, confetti, ribbons|sheets turn over as they fall|sp|ab|0||#f6efdc|fall
coins|coins tossed, poured or counted|they spin, fall and bounce|sp|b|0||#f2c14a|bounce
crumbs|food being eaten, cut or thrown|bits drop|sp|b|0||#b98549|bounce
# Magic
magic|a spell, a blessing, an enchanted thing|sparkles in the colour of the magic|sp|ab|1||#8fd3ff|rise
lightning|storm magic, a charged coil|small arcs jump|sp|ab|1|arcs|#5b83ff|arc
wisps|a ghost, a soul, a will-o'-the-wisp|pale lights swim about|sp|a|1||#c8f0ff|wander
shadow|living darkness, a rift, a dark altar|dark smoke seeps out|sp|a|0||#4b2a66|plume
curse|a spell that binds or controls, a cursed thing|dark signs turn round it|sp|a|0||#8a4fb0|orbit
# Body and feelings
sleep|somebody asleep|Z, z, z over the head|sp|a|0||#f4f6ff|letters
music|somebody sings or plays, a music box|notes float up|sp|a|0||#f6e7b2|letters
hearts|a kiss, somebody plainly in love|small hearts float up|sp|a|0||#ef6a86|letters
dizzy|somebody dizzy or knocked silly|little stars circle the head|sp|a|0||#ffe27a|orbit
tears|somebody crying|drops run and fall|sp|a|0||#a9dcff|drip
sweat|heavy work, great heat, fear|a drop or two fly off|sp|a|0||#cfeeff|burst
# Danger
poison|poison, acid, a foul smell, a toxic vat|sick green vapour curls|sp|a|0||#a9cf5a|plume
blood|a fresh wound, a butcher's hook|slow dark drops|sp|a|0||#8a1016|drip
'''
O=[];fam=''
for l in K.strip().split('\n'):
    if l[0]=='#': fam=l[2:]; continue
    n,h,m,on,pl,li,so,co,mo=l.split('|'); O.append(dict(name=n,family=fam,hint=h,seen=m,sprites='s' in on,places='p' in on,plays={'a':'all the while','b':'burst','ab':'both'}[pl],light=li=='1',sound='room-'+so if so else '',color=co,demo=mo))
T=lambda s:[dict(zip(('name','where','seen','sound'),r.split('|'))) for r in s.strip().split('\n')]
W=T('''Rain|outdoors and roofs|slanting streaks, splashes, drips from the edges|wx:rain
Downpour|outdoors and roofs|thick streaks, puddles jump, a grey light|wx:downpour
Thunderstorm|outdoors and roofs|a downpour with lightning far off|wx:storm
Snow|outdoors and roofs|slow flakes, breath shows|wx:snowfall
Blizzard|outdoors and roofs|flakes driven sideways, far things vanish|wx:blizzard
Cold snap|everywhere|glitter in the air, breath shows|wx:cold
Fog|outdoors|a pale veil, thicker far away|wx:fog
Sandstorm|outdoors|sand streams sideways, ochre light|wx:sandstorm
Ashfall|outdoors|grey flakes, smoky light|wx:ashfall
Dust|quests only|dust blows low over the ground|wx:dusty
Smoke|quests only|smoke drifts across, warm light|wx:smoky
Gloom|quests only|dark mist creeps along the ground|wx:gloom''')
S=T('''Hit|chest|a burst in the damage type's colour (steel, orange-red, ice blue, strong blue, purple, gold)|land-<weapon>
Critical hit|chest|the same, with the accepted comic lines|crit
Blocked|the shield or front hand|sparks, no burst|hit-metal
Harm over time|chest|by damage type: bleeding, burning, freezing, crackling, withering, a gold brand|debuff-poison
Stunned|over the head|dizzy stars|debuff-stun
Weakened|round the body|a dull violet haze sinks down|debuff-weaken
Marked|over the head|a red mark|debuff-mark
Guarded, warded|in front of the body|a pale shield of light, flashes when hit|ward
Stronger, faster|the ground and up|gold streaks rise|buff
Healed|chest|green-gold sparkles rise|heal
Stands up again|the ground|a gold ring and a column of light|heal
Falls|the ground|a puff of dust; coins if it had any|voice, body''')
M=T('''Regenerating|chest|green sparkles, always|
Vampiric|from the victim to the enemy|red drops fly back on each hit|
Evasive|the whole body|leaves an afterimage while its dodge is ready|
Thorns|round the body|a ring of thorns flashes when hit up close|
Mirrored|in front|a glassy pane flashes when hit by magic|
Volatile|chest|an unsteady orange glow, a blast on death|bomb
Ethereal|the whole body|half see-through, trailing mist|
Venomous|its weapon|green drips; the victim gets the harm over time|debuff-poison
Ambush|the squad's feet|dark hands of shadow hold them for the first seconds|debuff-weaken
Boss|the ground|a slow dark-red ring|boss-death
Undying|chest|a violet flame that lights again when it rises|
Ironclad|the outline|dull steel shine, sparks on every hit|hit-metal
Frenzied|the head|red steam|
Herculean|the ground|cracks and dust at each step|
Fire-, Frost-, Storm-touched|its weapon|the weapon glows in that colour|
Iron-, Hex-, Radiant-skinned|the outline|a thin shine: steel, purple, gold|''')
I=T('''Climbing rope, Map|before a check|no particles; the item's card shows|rustle
Whetstone|the weapon, once as the first fight opens|sparks run along the edge|work-grind
Padded jack|chest, once as the first fight opens|a puff of dust|work-cloth
Healing draught|the drinker|green-gold sparkles rise|heal
Smelling salts|the head of the fallen|a white puff, then stands up again|heal
4 coatings: Venom, Corrosive, Soulbane, Melting|the weapon, all quest|slow drips: green, yellow, pale blue, orange|debuff-poison
Withering rite, Null ward, Vigil charm|over the squad, as the fight opens|a ring of signs that closes: black-green, silver, gold|ward
3 ward scrolls: Fire, Frost, Storm|in front of the squad|a pane of light in that colour, flashes when it stops a hit|ward
3 bombs: Shrapnel, Spirit, Dark|from the thrower's hand to every enemy|one arc, one blast: iron bits and smoke, gold light, purple smoke|bomb
Turn undead scroll|over the enemies, as the fight opens|a beam of gold light|cast-spirit
Chilling elixir|over the enemies|frost sinks on them|cast-frost
Blinding smoke|over the enemies|a cloud of dark smoke that thins|bomb''')
F=T('''Stone, wood, metal, cloth|the feet|nothing|step-<ground>
Dirt, gravel|the feet|a little dust|step-<ground>
Sand|the feet|grains kicked back|step-<ground>
Grass|the feet|a blade or two|step-<ground>
Mud|the feet|a small dark splash|step-<ground>
Water|the feet|a splash and a ring|step-<ground>
Snow|the feet|a puff of snow|step-<ground>''')
B=T('''Building a room|its frame|wood chips and dust while they hammer; dust as the cloth comes off|build-tools, build-off
A room, floor or roof lands|its lower edge|dust to both sides|build-land
Digging a room out|the rock face|stone chips, then earth bursts out|work-pick, build-earth
Raising a room's tier|its frame|as building, then a glint over the new room|build-tools, level-up
Setting down a decoration|its foot|a small puff|assign''')
U=T('''Level up, a skill grows|the unit's card and the unit|gold streaks rise|level-up
Coins come in or go out|from the thing to the counter|coins fly over|coins
A goal is finished|its picture|confetti, once|pass
A chest opens|the chest|light and glints in the colour of its stars|loot-<stars>
Opening an unknown|the cover|the drawn cover bursts, then dust|cover-burst-<stuff>
The paper arrives|the newspaper|no particles: it unfurls|paper
A stamp or a signature|the paper|ink dots|stamp
A couple is formed|between the two|hearts, once|heal
Somebody leaves or dies|their card|petals sink, once|fail
A raid is coming|the edge of the screen|smoke and embers from the side it comes from|thunder''')
OLD=dict(motes='rays',window='glow',fungi='glow',haze='heat',water='ripples',rime='frost',fumes='poison',swarm='flies',debris='grit',flock='birds',arcs='lightning',hex='curse')     # v5's names, on the curios and decorations read before
json.dump(dict(note='The one list of effects of v6 (docs/design/particles.md). kinds: what an AI may name on a picture; the rest is played by the game at places it knows.',kinds=O,old=OLD,weather=W,states=S,traits=M,items=I,footsteps=F,building=B,moments=U),open('docs/design/particles.json','w'),ensure_ascii=False,indent=1)
import collections; print(len(O),collections.Counter(k['family'] for k in O),'sprites',sum(k['sprites'] for k in O),'places',sum(k['places'] for k in O),[len(x) for x in (W,S,M,I,F,B,U)])
R=lambda H,L:'| '+' | '.join(H)+' |\n|'+'---|'*len(H)+'\n'+'\n'.join('| '+' | '.join(str(c) for c in r)+' |' for r in L)+'\n'
def put(t,k,s): a,b=f'<!-- {k} -->\n',f'<!-- /{k} -->'; i,j=t.index(a)+len(a),t.index(b); return t[:i]+s+t[j:]
M_='docs/design/particles.md'; t=open(M_).read(); q=''
for f in dict.fromkeys(k['family'] for k in O): q+=f'\n**{f}**\n\n'+R(['Kind','On a picture','What moves','Plays','Light','On people','Sound'],[[f"`{k['name']}`",k['hint'],k['seen'],k['plays'],'yes' if k['light'] else '','yes' if k['sprites'] else '',f"`{k['sound']}`" if k['sound'] else ''] for k in O if k['family']==f])
t=put(t,'kinds',q+'\n')
for k,n in (('states','What happens'),('traits','Trait'),('items','Item'),('weather','Weather'),('footsteps','Ground'),('building','What'),('moments','Moment')): t=put(t,k,'\n'+R([n,'Where','What is seen','Sound'],[[f"**{r['name']}**",r['where'],r['seen'],f"`{r['sound']}`" if r['sound'] else ''] for r in dict(states=S,traits=M,items=I,weather=W,footsteps=F,building=B,moments=U)[k]])+'\n')
open(M_,'w').write(t)
