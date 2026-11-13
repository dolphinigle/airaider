FURRY = 'furry'

EDITS = {
    'bow': dict(name='Catkin exiled bowman', twist='duty-bound ex-royal archer who still salutes the king who exiled him',
                gear='a tall yew longbow and a quiver of arrows at his hip',
                change='the old Shooting row becomes Bow: his crossbow is now a longbow (the Crossbow style has its own row)'),
    'survival': dict(archetype_family='jaded cynic',
                     change='family only: five of six races had a bishop-cynic Survival row; his stingy-but-generous grumbling reads jaded cynic'),
    'leadership': dict(archetype_family='hot-blooded hero',
                       twist="roaring captain who leads from the front because he can't stand waiting",
                       personality='loud, brave, impatient, warm-hearted; first over every wall',
                       expression='a roaring, fanged battle grin',
                       gear='a broad longsword raised to wave the company on',
                       change="persona only: his letter-writing father twist doubled the elf commander's; look kept, letters dropped from gear"),
    'natural-weapons': dict(name='Catkin feral raider',
                            gear='no weapon: he fights with his hooked claws, his fangs and a lashing jaguar tail',
                            change='Berserk row reused for Natural weapons: the greataxe goes, he fights with claws and fangs'),
}

SUB = {
    'two-handed-heavy': 'open sleeveless shirt', 'polearm': 'lamellar', 'weapon-and-shield': 'plate',
    'dual-wield': 'armored bodysuit', 'single-weapon': 'fitted doublet', 'unarmed': 'wrestling trunks',
    'bow': "hunter's cloak and laced jerkin", 'throwing': 'crop vest', 'fire-magic': 'belly window',
    'frost-magic': 'fitted long coat', 'lightning-magic': 'bodysuit under open coat', 'holy': 'robes',
    'dark-magic': 'coat open to the waist', 'animal-companion': 'harness with short kilt', 'nature': 'moss mantle and hide wrap',
    'athletics': 'shirtless with bottoms', 'mining': 'cut-off undershirt and suspenders', 'cooking': 'service (chef)',
    'crafting': 'sleeveless tank', 'tailoring': 'corset vest over fitted shirt', 'survival': 'open fringed vest',
    'artistry': 'fitted silk shirt', 'negotiation': "long merchant's coat", 'leadership': 'battered plate',
    'intimidation': 'chain-wrapped fur armor', 'lore': 'academy gown', 'smithing': "smith's apron",
    'roguery': "thief's leathers", 'animal-handling': 'work shirt and bandana', 'doctor': "fitted surgeon's coat",
    'alchemy': 'work suit with vial harness', 'natural-weapons': 'loincloth and strap',
}

NEW = {
    'two-handed-graceful': dict(
        name='Catkin nodachi drifter', body='lean', archetype_family='cool guy',
        twist='settles every duel in one draw, then naps where he stood',
        personality='unhurried, laconic, unbothered, lethal',
        expression='a half-lidded, unbothered look',
        clothing_family='revealing', clothing_subtype='kimono open to the waist',
        clothing="a charcoal kimono worn open to the waist over his lean black-furred panther chest, a red obi sash, hakama tied tight at the hips with a visible bulge at the crotch, straw sandals on bare paws",
        colors=[['charcoal', '#2e2d33'], ['obi red', '#b3202e'], ['steel blue', '#6f8aa6']],
        gear='a very long nodachi drawn in one smooth arc and held with easy finesse'),
    'crossbow': dict(
        name='Catkin regimental arbalester', body='hunk', archetype_family='strict perfectionist',
        twist='drills his squad until all their bolts land in one hole',
        personality='stern, exacting, proud; purrs only at a perfect volley',
        expression='a stern stare under the cap peak, whiskers bristling',
        clothing_family='military', clothing_subtype='buttoned regimental uniform',
        clothing='a buttoned navy regimental jacket fitted tight over his broad striped furry tiger chest, a peaked cap between his ears, huge steel gauntlets, a white cross-belt, tight white breeches with a visible bulge at the crotch, tall black boots',
        colors=[['regiment navy', '#1f2a4e'], ['tiger orange', '#e07a22'], ['brass', '#c09a42']],
        gear="a heavy steel crossbow with a goat's-foot lever, a bolt case at his hip"),
    'firearm': dict(
        name='Catkin lion hand-cannoneer', body='bara', archetype_family='showman',
        twist='fires his hand cannon as much for the bang as the hit, and bows to the smoke',
        personality='loud, vain, theatrical, fearless',
        expression='a roaring, toothy grin, mane flared',
        clothing_family='military', clothing_subtype='officer coat open over the chest',
        clothing="a red artillery officer's coat with gold epaulettes hanging open over his huge furry lion chest, a black powder bandolier across it, tight black breeches with a visible bulge at the crotch, cuffed boots",
        colors=[['artillery red', '#a8202a'], ['mane gold', '#d6a23c'], ['powder black', '#18171b']],
        gear='a short brass hand cannon braced on his hip, a smouldering match cord'),
    'elemental-magic': dict(
        name='Catkin storm-and-ember spellslinger', body='hunk', archetype_family='genki',
        twist="can't sit still, so he casts fire, frost and lightning in one breath",
        personality='hyper, cheerful, loud; impossible to bore',
        expression='a wide, toothy grin, ears perked',
        clothing_family='skintight', clothing_subtype='bodysuit under open coat',
        clothing='a skintight sleeveless bodysuit in fire, frost and storm colour panels hugging his spotted serval furry build, a short open coat, rune bracers, skintight leggings with a visible bulge at the crotch, soft boots',
        colors=[['serval gold', '#d9a84a'], ['frost teal', '#3ab0b8'], ['spark violet', '#8a4ad0']],
        gear='bare clawed hands throwing a twisting braid of fire, frost and lightning'),
    'blood-magic': dict(
        name='Catkin blood priest', body='bara', archetype_family='sadistic villain',
        twist='purring hemomancer who licks the knife clean before every spell',
        personality='silky, cruel, playful; toys with his prey',
        expression='a slow, cruel, fanged smile',
        clothing_family='skimpy', clothing_subtype='harness',
        clothing='a crimson leather harness crossed over his bare furry caracal chest, a black loincloth over tight black shorts with a visible bulge at the crotch, gold arm rings, red-stained wraps on his paws',
        colors=[['blood red', '#8c1020'], ['caracal tan', '#c8925a'], ['ritual gold', '#c8a038']],
        gear='a curved bronze ritual knife, blood rising off it in whipping crimson threads'),
    'fae': dict(
        name='Catkin nine-lives trickster', body='hunk', archetype_family='smiling schemer',
        twist='bargained with the fae for nine lives and is behind on the payments',
        personality='grinning, slippery, charming; always talking his way out',
        expression='an impossibly wide, mischievous grin',
        clothing_family='revealing', clothing_subtype='open waistcoat, no shirt',
        clothing='a violet-striped waistcoat hanging open over his grey tabby furry chest with no shirt, a silver pocket-watch chain, tight violet-and-grey striped trousers with a visible bulge at the crotch, bare paws',
        colors=[['trickster violet', '#6a3aa0'], ['tabby grey', '#8e8a90'], ['moon pink', '#e090b8']],
        gear='fae glamour: he flickers between three grinning copies of himself, and the real one strikes'),
    'spirit-nature': dict(
        name='Catkin lion-spirit shaman', body='bear', archetype_family='daddy',
        twist='lazy pride father whose lion spirit does the hunting while he suns himself',
        personality='lazy, warm, protective; a rumbling laugh',
        expression='a lazy, contented smile',
        clothing_family='revealing', clothing_subtype='open hide vest',
        clothing='an open sleeveless hide vest over his big round furry chest and belly, a heavy bone-bead necklace, a hide kilt over snug leather shorts with a visible bulge at the crotch, bare paws',
        colors=[['savanna ochre', '#c89a4a'], ['grass green', '#7a9a3a'], ['dusk brown', '#5a3a2a']],
        gear='a long carved staff, a great golden spirit lion pacing at his side'),
    'faith': dict(
        name='Catkin relic-guard monk', body='hunk', archetype_family='kuudere',
        twist="guards a saint's relic tooth under a vow of silence he breaks only to purr",
        personality='silent, devoted, serene, immovable',
        expression='a serene, half-closed gaze',
        clothing_family='armored', clothing_subtype='bronze scale',
        clothing='a bronze scale cuirass fitted over his sand-coloured furry chest, a white linen kilt with a lapis-blue sash, bronze greaves, a small relic box on a chain at his chest',
        colors=[['temple bronze', '#b07a3a'], ['lapis blue', '#2a4a9a'], ['linen white', '#f2ede0']],
        gear='a bronze-headed staff, the relic box held up in prayer'),
    'draconic': dict(
        name='Catkin dragon-souled brawler', body='bara', archetype_family='hot-blooded hero',
        twist='hothead who swears the dragon spirit in his chest makes him start every fight',
        personality='hot-tempered, loud, loyal; sulks afterwards',
        expression='a furious, fanged snarl',
        clothing_family='armored', clothing_subtype='dragon-scale cuirass',
        clothing='a red dragon-scale cuirass strapped over his huge ginger furry chest, one scale pauldron, scale tassets over tight black leather breeches with a visible bulge at the crotch, iron greaves',
        colors=[['dragon red', '#b0282a'], ['ginger', '#d8823a'], ['iron black', '#222226']],
        gear='clawed fists wreathed in a red dragon spirit that roars up from his shoulders'),
    'unorthodox-melee': dict(
        name='Catkin frying-pan brawler', body='musclegut', archetype_family='nice guy',
        twist="fights with his grandmother's cast-iron pan and apologises to every dent",
        personality='friendly, cheerful, polite even mid-brawl',
        expression='a sheepish, friendly grin',
        clothing_family='non-revealing, body-hugging', clothing_subtype='straining work shirt and apron',
        clothing='a cream linen shirt straining over his round belly and broad calico furry chest, sleeves rolled, a green check apron tied high, tight brown trousers with a visible bulge at the crotch, wooden clogs',
        colors=[['calico orange', '#e08a3a'], ['cream', '#efe5cf'], ['check green', '#4a8a4a']],
        gear='a huge cast-iron frying pan swung like a mace'),
    'unorthodox-ranged': dict(
        name='Catkin blowpipe stalker', body='hunk', archetype_family='bishop cynic',
        twist="jungle exile who poisons his darts and his employer's wine with equal care",
        personality='quiet, cold, watchful; a cruel sense of humour',
        expression='a narrow-eyed, knowing smirk',
        clothing_family='skimpy', clothing_subtype='loincloth',
        clothing='a leaf-green loincloth over snug shorts with a visible bulge at the crotch, a dart pouch on a cord across his bare spotted ocelot furry chest, painted arm bands, bare paws',
        colors=[['jungle green', '#2a6a3a'], ['ocelot gold', '#d0a85e'], ['poison purple', '#7a2a8a']],
        gear='a long carved blowpipe and a pouch of feathered darts'),
    'unorthodox-magic': dict(
        name='Catkin tarot card-reader', body='musclegut', archetype_family='lazy slacker',
        twist='tavern card-reader who lets the cards choose his spells so he never has to',
        personality='lazy, smug, lucky, sleepy-voiced',
        expression='a sleepy, smug half-smile',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted waistcoat',
        clothing='a fitted midnight-blue brocade waistcoat buttoned tight over his round belly and furry chest, a loose cream shirt, a fringed rose shawl, tight black trousers with a visible bulge at the crotch, rings on his claws',
        colors=[['tarot midnight', '#20204a'], ['star gold', '#e0c050'], ['rose', '#c0506a']],
        gear='card magic: a fanned tarot deck, glowing cards flying from his paw like blades'),
    'unorthodox-spirit': dict(
        name='Catkin spirit-lantern keeper', body='bara', archetype_family='gentle giant',
        twist='big quiet keeper of a paper lantern full of ghost cats he walks home each night',
        personality='quiet, gentle, patient, a little eerie',
        expression='a soft, faraway smile',
        clothing_family='non-revealing, plain', clothing_subtype='travelling robes',
        clothing="long plain indigo travelling robes closed to the throat over his big frame, a straw hat on his back, a wide rope belt, wrapped shins and sandals",
        colors=[['indigo', '#2a3a6a'], ['lantern orange', '#f09a3a'], ['ghost white', '#e8eef2']],
        gear='a paper lantern on a pole, ghostly cat spirits pouring out of it to pounce'),
}

EDITS['two-handed-heavy'] = dict(archetype_family='hot-blooded hero',
    change='family only: Two-handed heavy was golden himbo in three races (rule 7 spread); his boisterous-senpai twist is the hot-blooded hero kind')
EDITS['weapon-and-shield'] = dict(archetype_family='loyal retainer', name='Catkin banner shield',
    twist="sworn shield of the company's banner-bearer who steps in front of every arrow meant for him",
    personality='silent, devoted, steady; never leaves his charge\'s side',
    change='persona: Weapon and shield was stoic warrior in three races (rule 7 spread)')
EDITS['bow'] = dict(name='Catkin rooftop archer', archetype_family='lecher',
    twist='rooftop archer who shoots love notes to the barmaids and arrows at everyone else',
    personality='flirty, cocky, playful; a dead shot',
    expression='a flirty, lopsided grin, one eye closed to aim',
    clothing="a hooded olive hunter's cloak with the hood pushed back off his ears, a brown leather jerkin laced closed over a linen shirt with the sleeves rolled to the elbow over his striped furry forearms, a red ribbon favour tied round his bicep, fitted brown trousers with a visible bulge at the crotch, tall soft boots",
    gear='a tall yew longbow and a quiver of arrows at his hip, a rolled love note tied to one arrow',
    change='the old Shooting row becomes Bow: crossbow swapped for a longbow; persona moved from stoic exile (Bow was stoic warrior in three races, and his exile twist echoed the human knight)')
EDITS['negotiation'] = dict(name='Catkin market crier', archetype_family='genki',
    twist='jolly market crier who haggles at the top of his voice until the whole square is laughing',
    personality='loud, cheerful, quick-tongued; never lets a crowd go quiet',
    expression='a huge, beaming grin, mouth open mid-shout',
    clothing_subtype="market trader's smock",
    clothing="a loose orange-and-cream striped market smock belted over his round furry belly, a wide-brimmed feathered hat between his ears, a coin apron, fitted brown trousers with a visible bulge at the crotch, buckled shoes",
    colors=[['market orange', '#e8822a'], ['awning blue', '#3a7ac8'], ['smock cream', '#f2e6cc']],
    gear="a brass hand bell and a pair of merchant's scales",
    change='persona and look: Negotiation was a smiling schemer in a fine coat in four races (rule 7 spread)')


# ---- critic pass (critic-men.json) ----
import json as _j
_SP = {s['skill']: s for s in _j.load(open('/home/irvan/airaider/experiments/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/specs/catkin-man.json'))}
def oc(skill): return _SP[skill]['clothes']
def fix(key, why='', **kw):
    if key in NEW:
        NEW[key].update(kw); return
    e = EDITS.setdefault(key, {}); prev = e.get('change'); e.update(kw)
    e['change'] = (prev + '; ' if prev else '') + why

fix('two-handed-heavy', 'military quota moved here off the crossbow and firearm rows, worn open; recoloured off the human rust-red/iron-grey scheme',
    name='Catkin hammer sergeant', clothing_family='military', clothing_subtype='regimental coat worn open',
    clothing='a teal regimental coat with the sleeves torn off, hanging open over his hairy chest, bronze buttons, bronze bracers, a wide brown leather belt, tight brown leather pants with a visible bulge at the crotch, heavy iron-capped boots',
    colors=[['regiment teal', '#2a7a78'], ['bronze', '#a8783a'], ['buttermilk', '#f0e2c0']])
fix('single-weapon', 'military quota moved here, fitted: a courtly officer-duelist',
    clothing_family='military', clothing_subtype="buttoned officer's coat",
    clothing="a fitted burgundy officer's coat buttoned to the throat with gold epaulettes, cut close over his broad chest, the sleeves ending at the elbow over his seal-brown furry forearms, fitted burgundy breeches with a visible bulge at the crotch, tall black cuffed boots")
fix('mining', 'setting: "bulldozer" is a modern machine word',
    twist='battering ram of a miner who digs anyone out of a cave-in')
fix('crafting', 'setting: "tank top" is modern',
    clothing=oc('Crafting').replace('a sweat-damp canvas-tan tank top', 'a sweat-damp sleeveless canvas shirt'))
fix('alchemy', 'adults: "prodigy" read too young; setting: the one-piece work suit read as a boilersuit',
    name='Catkin guild-expelled alchemist', twist='master alchemist thrown out of the guild for sneering at every guild master',
    clothing_subtype='buckled jerkin and vial harness',
    clothing="a snug buckled charcoal leather alchemist's jerkin stretched over his broad chest and round belly, the sleeves rolled over his grey furry forearms, a leather strap harness of glowing vials across his chest, tight charcoal breeches with a visible bulge at the crotch, heavy buckled boots")
fix('animal-handling', 'adults: no old catkin men',
    twist='world-weary drover in his prime, dusty and sun-faded, who swears horses beat people')
fix('intimidation', 'colours: black, blood red and iron was the intimidation scheme in five races',
    clothing=oc('Intimidation').replace('a blood-red sash', 'a bruise-purple sash'),
    colors=[['iron', '#5a5e66'], ['bruise purple', '#5a2a5a'], ['bone', '#e6dcc6']])

fix('crossbow', name='Catkin pavise arbalester', clothing_family='armored', clothing_subtype='breastplate and kettle hat',
    clothing='a riveted steel breastplate over a padded navy jack, a steel kettle hat between his ears, steel gauntlets, tight white breeches with a visible bulge at the crotch, tall black boots',
    gear="a heavy steel crossbow with a goat's-foot lever, a tall painted pavise planted beside him")
fix('firearm', clothing_family='revealing', clothing_subtype='powder apron over bare chest',
    clothing='a leather powder apron over his bare furry lion chest, a black powder bandolier across it, tight black breeches with a visible bulge at the crotch, cuffed boots',
    colors=[['artillery blue', '#34588a'], ['gun brass', '#b8923a'], ['smoke grey', '#7a7a80']])
fix('draconic', archetype_family='jaded cynic', clothing_family='skimpy', clothing_subtype='loincloth, branded chest',
    twist='unwilling host who wants the dragon spirit out and keeps losing the argument',
    personality='sour, sardonic, weary; argues with himself', expression='a sour, put-upon scowl, eyes glowing red',
    clothing='bare-chested, a glowing dragon brand burned across his ginger furry chest, a black loincloth over snug leather shorts with a visible bulge at the crotch, iron arm rings, bare paws',
    colors=[['ember amber', '#e0902a'], ['ash grey', '#5c5a5e'], ['ginger cream', '#f0d8b0']],
    gear='clawed fists; the brand on his chest flares into a red dragon spirit')
fix('faith', name='Catkin scripture ascetic', clothing_family='non-revealing, body-hugging', clothing_subtype='fitted wrap tunic',
    twist='ascetic who has written a prayer for every life he has taken on strips round his arms, and is running out of arm',
    clothing='a fitted saffron wrap tunic crossed and belted tight over his sand-furred chest, the sleeves pushed up to show prayer-script strips wound round his forearms, fitted linen trousers with a visible bulge at the crotch, wrapped feet',
    gear='a hand prayer wheel spinning out ribbons of glowing script')
fix('spirit-nature', clothing_family='non-revealing, plain', clothing_subtype='ceremonial tunic',
    clothing='a long ochre ceremonial tunic closed to the throat over his big round frame, a thick lion-mane collar, a bone-bead sash, plain trousers, bare paws')
fix('elemental-magic', clothing_family='revealing', clothing_subtype='open sleeveless robe',
    clothing='an open sleeveless robe in fire, frost and storm colour panels over his bare spotted serval chest, rune bracers, tight leggings with a visible bulge at the crotch, soft boots')
fix('lightning-magic', 'adults: "apprentice" read young', name='Catkin storm-caller',
    twist='self-taught storm-caller who overcharges every spell and laughs when it works')
fix('unorthodox-melee', expression='a friendly, apologetic grin')
fix('animal-handling', '', name='Catkin trail drover')
