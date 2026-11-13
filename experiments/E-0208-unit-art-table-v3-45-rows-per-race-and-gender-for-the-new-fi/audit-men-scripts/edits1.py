# (race, key): dict(fields..., dup=..., why=...)
E = {}
def e(race,key,dup,why,**f): E[(race,key)] = dict(f=f,dup=dup,why=why)

# ---------------- HUMAN ----------------
e('human','crossbow','catkin-man/crossbow (drill sergeant drilling his squad); orc-man/intimidation + wolfkin-man/leadership (buttoned uniform, peaked cap, huge gauntlets)',
  'drill-sergeant persona and the cap-and-gauntlets uniform both repeated; now a seasick ship\'s marine in a naval jacket',
  name='Human ship\'s marine',
  twist='ship\'s marine who stands at the rail through every broadside without a flinch, then quietly throws up once it is over',
  personality='unshakeable, terse, dutiful; seasick between battles and too proud to say so',
  expression='a hard, level stare, jaw clenched',
  clothing_subtype='naval marine jacket, buttoned (naval)',
  clothing='a short navy marine\'s jacket buttoned tight across his huge chest, red cuffs, crossed white belts, a black tarred round hat, heavy cuffed leather gauntlets, tight white duck trousers with a visible bulge at the crotch, buckled black shoes',
  colors=[['marine navy','#1f2c4a'],['cross-belt white','#ece8de'],['cuff red','#a32a2a']])
e('human','animal-companion','orc-man/frost-magic, elf-man/animal-handling (still serving a dead lord); human-man/survival (fur mantle over a laced shirt)',
  'dead-lord retainer repeated three times; outfit too close to the human woodsman',
  twist='kennelmaster who swore himself to the captain over a drunken card game and treats the oath as holy',
  personality='earnest, steady, fiercely loyal; takes a drunken oath dead seriously',
  clothing_subtype='huntsman\'s coat and hood',
  clothing='a closed buff leather huntsman\'s coat to mid-thigh, belted, a rolled hunter-green hood at his shoulders, a brass hunting horn on a baldric, fitted brown breeches with a visible bulge at the crotch, tall brown boots',
  colors=[['buff leather','#b89668'],['hunter green','#2f5232'],['horn ivory','#e6dcc2']])
e('human','survival','catkin-man/animal-companion (bitter survivor who trusts only his tiger), wolfkin-man/survival',
  'the "bitter survivor who trusts no one" persona',
  twist='woodsman who charges travellers to lead them out of the forest he got them lost in',
  personality='terse, wry, mercenary; always leads you out, eventually')
e('human','negotiation','dragonkin-man/intimidation (polite finger-breaker); catkin-man/roguery (pays the widows); dragonkin-man/negotiation (merchant greatcoat with a gold chain)',
  'finger-breaking and widows both repeated; long coat with gold chain repeated',
  name='Human court go-between',
  twist='court go-between who carries both sides\' peace terms and quietly rewrites each one to suit himself',
  personality='smooth, smiling, patient, calculating; edits every letter he carries',
  clothing_subtype='envoy\'s houppelande gown',
  clothing='a long black houppelande gown with burgundy fur-trimmed hanging sleeves, belted high over his broad chest, a burgundy chaperon hat, a heavy gold chain of office, black hose, pointed black shoes',
  gear='a satchel of sealed letters, a stick of red wax and a stiletto hidden in his sleeve')
e('human','nature','orc-man/nature (plants roses on the battlefield); orc-man/unorthodox-ranged (bees)',
  'grave-planting / bee hooks overlapped',
  twist='carefree hermit who lives in a hollow oak and invites every passing soldier in for honey cakes',
  personality='carefree, sweet, trusting; feeds anyone who knocks')
e('human','lightning-magic','human-man/polearm (carouser who drinks his pay); orc-man/fire-magic (festive drinker)',
  'second festive drinker in the human table',
  twist='storm-caller who wakes the camp every dawn by ringing the bell with a lightning bolt, whooping',
  personality='cheerful, loud, energetic; the camp\'s unwanted alarm',
  gear='a copper-banded oak staff crackling with lightning',
  colors=[['storm blue','#2f4d8a'],['copper','#b8692f'],['spark amber','#e0a43a']])
e('human','mining','catkin-man/two-handed-graceful, catkin-man/frost-magic, wolfkin-man/nature (nappers); catkin-man/mining (keeps his crew alive)',
  'napping and never-loses-a-man hooks repeated',
  twist='foreman who adopts every new digger as a son and teaches them to box on the lunch break',
  personality='warm, bossy, fatherly; a soft spot for cats')
e('human','athletics','wolfkin-man/athletics, dragonkin-man/athletics (haulers); elf/orc/dragonkin athletics (open sleeveless work vests)',
  'hauler persona and the open work vest repeated',
  twist='sunny lunk who enters every village\'s caber toss and gives the prize ham to the loser',
  personality='sunny, simple, cheerful, generous',
  clothing_subtype='belted plaid over bare chest',
  clothing='a belted green tartan great-kilt worn low on the hips with one end thrown over a shoulder, leaving his chest and abs bare, a dark leather sporran, cream wool hose, laced brogues',
  gear='a pine caber over one shoulder',
  colors=[['tartan green','#3e6a3a'],['sporran brown','#5a3a22'],['hose cream','#e8dcc0']])
e('human','unorthodox-spirit','orc-man/spirit-nature, dragonkin-man/draconic, catkin-man/draconic (argue with their spirit)',
  'arguing-with-the-spirit hook repeated',
  twist='gravedigger who casts his grandfather\'s knucklebones and takes bets from the dead on who is next')
e('human','fire-magic','orc-man/draconic, catkin-man/dark-magic (open black long coat with gold over a bare chest)',
  'black-and-gold open long coat repeated',
  clothing_subtype='sheer shirt knotted at the waist',
  clothing='a sheer flame-orange silk shirt worn open and knotted at the waist, its billowing sleeves pushed up, his chest bare in the gap, gold rings on every finger, tight black leather pants with a visible bulge at the crotch, black boots with gold toes')
e('human','cooking','catkin-man/cooking, orc-man/cooking (white double-breasted chef\'s coat)',
  'three identical chef\'s coats',
  clothing_subtype='mess-sergeant tunic and forage cap',
  clothing='a tight sleeveless grey wool mess-sergeant\'s tunic laced at the sides over his broad chest and round belly, a brass regimental badge, a brick-red armband, a long leather butcher\'s apron tied low, a soft grey forage cap, slate trousers with a visible bulge at the crotch, heavy black boots',
  colors=[['mess grey','#80838a'],['apron leather','#6a4a32'],['brick red','#a5402d']])
e('human','two-handed-graceful','elf-man/single-weapon (buttoned high-collared fencing doublet, black breeches, tall boots)',
  'same fencing doublet as the elf duelist',
  clothing_subtype='sleeveless arming jacket',
  clothing='a fitted sleeveless quilted crimson arming jacket laced up both sides over his broad chest, his big arms bare to black leather vambraces, a black leather two-hander baldric across his back, tight black hose with a visible bulge at the crotch, tall black boots')
e('human','animal-handling','wolfkin-man/animal-handling (skintight riding leathers)',
  'second skintight riding suit on the same key',
  clothing_subtype='squire\'s arming doublet and hose',
  clothing='a skintight barn-red squire\'s arming doublet laced to tight buckskin hose with points, hugging his huge chest and thighs, a hand-me-down mail collar, a visible bulge at the crotch, scuffed saddle-brown riding boots')

# ---------------- ELF ----------------
e('elf','doctor','wolfkin-man/doctor (silent medic who patches you up without a word)',
  'second silent medic',
  twist='court physician who diagnoses everyone he meets out loud, unasked, in a flat voice, and is always right',
  personality='cool, blunt, precise; diagnoses strangers unprompted',
  expression='a cool, level, assessing gaze')
e('elf','animal-companion','wolfkin-man/animal-companion, catkin-man/animal-companion (trusts only his animal); catkin-man/animal-companion (beast-handler harness)',
  'trusts-only-his-animal persona and the handler harness repeated',
  twist='falconer sure his eagle is his late grandmother reborn, who asks her blessing before every fight',
  personality='gentle, trusting, earnest, a little dreamy',
  clothing_subtype='sarong and feather cowl',
  clothing='bare-chested, a feather-trimmed falconer\'s cowl draped over his shoulders, a long brown leather falconry gauntlet up to the shoulder on one arm, an olive linen wrap tied low at one hip like a sarong over snug shorts with a visible bulge at the crotch, bare feet')
e('elf','animal-handling','orc-man/frost-magic, human-man/animal-companion (still serving a dead lord)',
  'dead-lord retainer repeated',
  twist='stablemaster sworn to a warhorse, not a man: he serves whoever rides her',
  personality='haughty, proud, loyal; gentle only with her')
e('elf','blood-magic','elf-man/alchemy (sells to the other side too)',
  'two both-sides dealers in one table',
  twist='blood-mage who thinks every oath is worthless, so makes the company swear theirs in blood',
  personality='sardonic, cold, distrustful; secretly attached')
e('elf','athletics','catkin-man/athletics (races anyone to the next hill); elf/orc/dragonkin athletics (open sleeveless work vests)',
  'racer persona and the open work vest repeated',
  twist='tireless tree-trimmer who climbs the tallest tree in every camp to shout the morning greeting',
  personality='energetic, cheerful, restless; first awake',
  expression='a bright, breathless grin',
  clothing_subtype='wet see-through shirt',
  clothing='a thin linen shirt with the sleeves torn off, soaked through and clinging see-through to his chest and abs, bark-brown breeches rolled to the knee with a visible bulge at the crotch, a moss-green sash, a coiled rope over one shoulder, bare feet')
e('elf','two-handed-graceful','dragonkin-man/unorthodox-magic (admires himself in mirrors); dragonkin-man/two-handed-graceful, catkin-man/two-handed-graceful (silk robe open to the waist, obi, hakama)',
  'reflection-admirer persona and the open robe with obi repeated',
  twist='swordsman who sits for a portrait after every victory and makes the company wait',
  personality='vain, languid, graceful; makes everyone wait',
  clothing_subtype='side-open silk tabard',
  clothing='a high-collared lavender silk tabard open at both sides from shoulder to hip, baring his arms and flanks, silver arm cuffs, a long trailing silver sash, tight white hose with a visible bulge at the crotch, silver-laced sandals')
e('elf','roguery','human-man/roguery (gentleman thief who returns the love letters)',
  'second gentleman thief with a gift-giving code',
  twist='highborn burglar who steals only from hosts who were rude to him at dinner',
  personality='courteous, charming, playful; petty about manners')
e('elf','unarmed','human-man/unarmed, orc-man/unarmed (shirtless, saffron/crimson sash, white wraps, barefoot)',
  'three identical monk outfits',
  clothing_subtype='split kilt, flour-dusted',
  clothing='bare-chested, a short saffron hakama-style kilt split at the sides over snug shorts with a visible bulge at the crotch, flour dusting his forearms, iron knuckle guards, bare feet')
e('elf','fire-magic','elf-man/frost-magic, elf-man/elemental-magic (high-collared robe open down the front)',
  'third open robe in the elf table',
  clothing_subtype='plunging court doublet',
  clothing='a scarlet court doublet with a stiff high collar, cut away into a deep plunging V to the navel over his bare chest, black lace at the cuffs, amber embroidery, black gloves, tight black pants with a visible bulge at the crotch, black heeled boots')
e('elf','elemental-magic','elf-man/frost-magic (robe open over a bare chest)',
  'another open robe in the elf table',
  clothing_subtype='one-shoulder draped mantle',
  clothing='a sky-blue silk mantle draped over one shoulder and across his body, leaving half his chest bare, a sand-coloured belt hung with four rune stones, fitted trousers with a visible bulge at the crotch, soft boots')
e('elf','spirit-nature','human-man/spirit-nature (open fringed shaman\'s coat over a bare chest); orc-man/unorthodox-ranged etc. (apologises)',
  'shaman\'s open fringed coat repeated; apology quirk repeated',
  personality='gentle, slow, warm; shrugs off his spirit\'s temper with a laugh',
  clothing_subtype='bear-pelt hood cloak',
  clothing='a whole bear pelt worn as a cloak, the bear\'s head as a hood over his own, open over his bare broad chest and belly, a bone-bead belt, fitted leather trousers with a visible bulge at the crotch, barefoot')
e('elf','nature','catkin-man/nature (moss mantle and hide wrap); human-man/nature (leaf wrap kilt)',
  'leaf and moss wraps repeated',
  clothing_subtype='flower loin-drape and antler crown',
  clothing='bare-chested under a great antlered crown of living wood, a long trailing loin-drape of white flowers and ivy hanging from a gold girdle over snug shorts with a visible bulge at the crotch, gold arm torcs, bare feet')
e('elf','unorthodox-ranged','human-man/unorthodox-ranged (bare chest, short shoulder cape, tasselled belt, riding trousers)',
  'same steppe rider outfit',
  clothing_subtype='loin-wrap and sun hat',
  clothing='a sun-faded coral loin-wrap tied high on the hips over snug shorts with a visible bulge at the crotch, a wide straw sun hat hanging on a cord at his back, white clay stripes on his bare chest and arms, carved bone arm rings, bare feet')
e('elf','crossbow','elf-man/bow (skintight forest-green hunter\'s leathers)',
  'two forest leathers in one table',
  clothing_subtype='knitted watch suit',
  clothing='a skintight grey wool knit sentry\'s suit with a rolled collar, a sleeveless quilted watch vest over it, a knitted watch cap, a bolt quiver strapped to his thigh, a visible bulge at the crotch, soft knee boots',
  colors=[['watch blue','#3a4e6a'],['bark grey','#6a6458'],['frost silver','#d6dbe0']])
e('elf','smithing','human/catkin/wolfkin/orc/dragonkin smithing, dragonkin-man/cooking (leather apron over a bare chest)',
  'nine leather aprons over bare chests',
  clothing_subtype='spark cape and forge kilt',
  clothing='a short heavy leather spark-cape over one shoulder, his chest bare and sweaty, a riveted leather forge kilt over tight brown leather breeches with a visible bulge at the crotch, steel-studded bracers, a soot-stained ember-orange headband, iron-capped boots')
e('elf','survival','human-man/survival (grey fur mantle over a laced top)',
  'grey fur mantle repeated',
  clothing_subtype='fitted ghillie tunic',
  clothing='a fitted hooded tunic sewn all over with strips of moss and bark, laced tight to the throat, a rust scarf, tight leather pants with a visible bulge at the crotch, wrapped boots')
e('elf','leadership','orc-man/leadership (officer\'s coat open over a bare chest)',
  'two open officer coats; made this one clearly naval',
  clothing_subtype='naval captain\'s coat open over the chest (naval)',
  clothing='a navy naval captain\'s frock coat with gold-laced cuffs and epaulettes worn open over his bare chest, a gold-laced black bicorne, a crimson sash, a gold-buckled sword belt, fitted navy breeches with a visible bulge at the crotch, tall black boots')
