FURRY = 'none'

EDITS = {
    'beast-form': dict(name='Orc boar-blood berserker', archetype_family='hot-blooded hero',
                       twist='hothead who swears he has the beast under control, every single time',
                       personality='hotheaded, proud, loud, reckless; swears he is in control',
                       expression='a furious, tusk-baring roar, eyes blazing red',
                       gear='no weapon: mid-charge his tusks lengthen into curved ivory, a bristling black boar mane rises along his shoulders and his hands harden into black bone talons',
                       change="Berserk row reused for Beast form (D-0580): the maul becomes a mid-fight boar transformation; persona off wild barbarian, and his twist doubled the human's and dragonkin's"),
}

SUB = {
    'two-handed-heavy': 'harness', 'polearm': 'brigandine', 'weapon-and-shield': 'scale hauberk', 'dual-wield': 'cropped open vest',
    'single-weapon': 'fitted doublet', 'unarmed': 'shirtless with sash', 'bow': 'fitted hooded jerkin', 'throwing': 'wrapped fighting tunic',
    'fire-magic': 'robe open off the shoulders', 'frost-magic': 'fur mantle over winter tunic', 'lightning-magic': 'harness with storm cloak',
    'holy': 'vestments open to the navel', 'dark-magic': 'tight silk under open greatcoat', 'animal-companion': 'shirtless with shawl and loin wrap',
    'nature': 'straining work shirt and suspenders', 'athletics': 'open work vest', 'mining': 'shirtless with suspenders',
    'cooking': 'service (chef)', 'crafting': 'sleeveless shirt hanging open', 'tailoring': 'fitted waistcoat', 'survival': 'pelt cloak open over chest',
    'artistry': 'open bolero', 'negotiation': 'buttoned brocade coat', 'leadership': 'lamellar with fur-collared cloak', 'intimidation': 'spiked plate and chains',
    'lore': 'robes', 'smithing': "smith's apron", 'roguery': 'tight leathers', 'animal-handling': 'smock and cloak', 'doctor': "barber-surgeon's smock (workwear)",
    'alchemy': 'stained coat open', 'beast-form': 'loincloth',
}

NEW = {
    'two-handed-graceful': dict(
        name='Orc glaive master', body='hunk', archetype_family='gentleman',
        twist='bows to every opponent and finishes the bow after they fall',
        personality='courteous, calm, precise; terrifying when insulted',
        expression='a calm, courteous half-smile',
        clothing_family='armored', clothing_subtype='lamellar',
        clothing='fitted lacquered teal lamellar over a black silk under-robe, flared shoulder plates, a white sash, fitted black hakama with a visible bulge at the crotch, armoured shin guards',
        colors=[['lacquer teal', '#1f6a6a'], ['silk black', '#141418'], ['sash white', '#f0eee6']],
        gear='a long, elegant glaive with a curved blade and a white tassel, spun with finesse'),
    'crossbow': dict(
        name='Orc siege arbalester', body='bara', archetype_family='bad boy',
        twist='winds his arbalest one-handed to show off and still loses the bet',
        personality='brash, cocky, competitive; a good-humoured loser',
        expression='a brash, tusky grin',
        clothing_family='military', clothing_subtype='buttoned regimental uniform',
        clothing='a buttoned olive siege-corps jacket with brass buttons straining over his huge chest and arms, a peaked cap, huge iron gauntlets, a black cross-belt, tight olive breeches with a visible bulge at the crotch, heavy boots',
        colors=[['siege olive', '#4e5a2e'], ['gauntlet iron', '#5c6066'], ['brass button', '#c09a40']],
        gear='a huge steel siege arbalest with a crank windlass'),
    'firearm': dict(
        name='Orc blunderbuss corsair', body='hunk', archetype_family='sly rogue',
        twist='boisterous corsair who names every blunderbuss shot after an ex',
        personality='boisterous, flirty, cheerful, unreliable',
        expression='a roguish, tusky wink',
        clothing_family='military', clothing_subtype='naval coat open over the chest',
        clothing="a navy naval captain's coat with gold buttons and epaulettes hanging open over his bare green chest, a wide red sash, tight white breeches with a visible bulge at the crotch, cuffed sea boots, a tricorne",
        colors=[['naval navy', '#1a2650'], ['epaulette gold', '#d8b040'], ['corsair red', '#b82830']],
        gear='a brass blunderbuss, a cutlass in his sash'),
    'elemental-magic': dict(
        name='Orc lazy archmage', body='musclegut', archetype_family='lazy slacker',
        twist='throws fire, frost and lightning at once so the fight ends before lunch',
        personality='lazy, jolly, efficient, always hungry',
        expression='a drowsy, satisfied grin',
        clothing_family='revealing', clothing_subtype='robe slipping off the shoulders',
        clothing="a loose sky-blue mage's robe slipping open off both shoulders over his broad green chest and round belly, a rope belt, tight grey trousers with a visible bulge at the crotch, sandals",
        colors=[['robe sky', '#6a9ad0'], ['robe gold', '#d8b860'], ['ember', '#e0602a']],
        gear='a short staff in one hand and a roast fowl drumstick in the other, fire, frost and lightning spiralling round him'),
    'blood-magic': dict(
        name='Orc blood-pact warlock', body='bara', archetype_family='bishop cynic',
        twist='pays for every spell in his own blood and bills the company for the bandages',
        personality='sarcastic, sour, self-reliant; secretly protective',
        expression='a sour, sarcastic sneer',
        clothing_family='skintight', clothing_subtype='tight leathers with vial harness',
        clothing='skintight oxblood leathers laced up the chest over his huge build, a red cord harness hung with vials, skintight leggings with a visible bulge at the crotch, bandaged forearms, black boots',
        colors=[['dried blood', '#5a1418'], ['vial red', '#c01828'], ['bandage white', '#ece6da']],
        gear='a curved bone knife, his own blood pulled into a hovering crimson glaive'),
    'fae': dict(
        name='Orc fae-smitten woodsman', body='hunk', archetype_family='golden himbo',
        twist="the fae queen fell for him and he hasn't noticed yet",
        personality='sunny, oblivious, kind, strong as an ox',
        expression='a big, sunny, oblivious grin',
        clothing_family='revealing', clothing_subtype='open shirt',
        clothing="a white linen shirt open to the belt over his green chest, a fae flower wreath on his head, tight green breeches with a visible bulge at the crotch, a silver ribbon favour tied on his bicep, soft boots",
        colors=[['fae pink', '#e890b8'], ['wreath green', '#5aa04a'], ['favour silver', '#c8ccd4']],
        gear="a woodcutter's axe glittering with fae glamour, petals and fae lights swirling round him"),
    'spirit-nature': dict(
        name='Orc boar-spirit shaman', body='bara', archetype_family='wild barbarian',
        twist='charges into battle beside a spirit boar only he can see, and argues with it',
        personality='wild, loud, earthy, superstitious',
        expression='a wild, tusky battle grin',
        clothing_family='skimpy', clothing_subtype='loincloth',
        clothing='bare-chested under a boar-hide mantle with the tusks at his shoulders, a hide loincloth over snug shorts with a visible bulge at the crotch, ochre stripes on his arms, bone anklets, barefoot',
        colors=[['boar hide', '#7a5232'], ['ochre stripe', '#d0902a'], ['spirit teal', '#3ac0a0']],
        gear='a tusk-tipped totem spear, a huge glowing teal spirit boar charging beside him'),
    'faith': dict(
        name='Orc chieftain-priest', body='mature', archetype_family='stoic warrior',
        twist='old chieftain-priest who has never missed a dawn prayer, not even mid-siege',
        personality='grave, wise, unshakable, dryly kind',
        expression='a grave, steady gaze',
        clothing_family='non-revealing, plain', clothing_subtype='prayer robes',
        clothing='long grey-green prayer robes closed to the throat, a heavy necklace of ancestor prayer beads, a stole embroidered with clan sigils, sandals',
        colors=[['prayer grey', '#7a8070'], ['clan ochre', '#c08a3a'], ['bead bone', '#e6dcc6']],
        gear='a carved ancestor-relic staff, prayer beads held up in his raised fist'),
    'draconic': dict(
        name='Orc dragon-chosen warlord', body='hunk', archetype_family='narcissist',
        twist='sure the dragon spirit chose him for his looks',
        personality='vain, proud, magnetic, loud',
        expression='a smug, preening grin',
        clothing_family='armored', clothing_subtype='dragon-scale cuirass',
        clothing='a gold dragon-scale cuirass fitted to his chest, a horned dragon-skull pauldron, scale tassets over tight black leather breeches with a visible bulge at the crotch, gold-banded greaves',
        colors=[['dragon gold', '#d8a830'], ['horn black', '#1c1a18'], ['wing crimson', '#a02028']],
        gear='a great curved blade, a golden dragon spirit coiled over his shoulders'),
    'unorthodox-melee': dict(
        name='Orc galley oarsman', body='musclegut', archetype_family='jaded cynic',
        twist='freed galley slave who kept his oar and swings it at slavers for free',
        personality='gruff, bitter, dry; quietly decent',
        expression='a dry, unimpressed scowl',
        clothing_family='skintight', clothing_subtype='tight leathers',
        clothing="a skintight sleeveless oiled-leather rower's jerkin laced shut over his broad chest and belly, skintight leather breeches with a visible bulge at the crotch, a broken iron shackle on one wrist, bare feet",
        colors=[['oar wood', '#8a6a42'], ['chain iron', '#50545a'], ['sea blue', '#2a5a7a']],
        gear='a long iron-shod galley oar swung in wide sweeps'),
    'unorthodox-ranged': dict(
        name='Orc beekeeper', body='bara', archetype_family='innocent sweetheart',
        twist='gentle beekeeper whose hurled hives do the fighting while he apologises',
        personality='gentle, shy, sweet; fierce about his bees',
        expression='a shy, apologetic smile',
        clothing_family='non-revealing, body-hugging', clothing_subtype="snug beekeeper's smock",
        clothing="a snug honey-yellow beekeeper's smock buttoned over his huge chest and arms, a veiled hat pushed back off his face, thick gloves, tight brown trousers with a visible bulge at the crotch, boots",
        colors=[['honey', '#e8b030'], ['smock cream', '#f0e6c8'], ['hive brown', '#7a5428']],
        gear='clay beehives hurled like grenades, angry swarms bursting out'),
    'unorthodox-magic': dict(
        name='Orc throat-singer', body='musclegut', archetype_family='showman',
        twist='throat-singer whose low drone cracks stone and makes the whole camp weep',
        personality='proud, dramatic, soulful; a show-off',
        expression='a proud, booming open-mouthed song',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted deel coat',
        clothing='a fitted embroidered crimson deel coat crossed and belted tight over his broad chest and belly, a silver-studded belt, tight dark trousers with a visible bulge at the crotch, upturned felt boots',
        colors=[['deel crimson', '#9a2030'], ['silver stud', '#c0c4c8'], ['steppe blue', '#2a6aa0']],
        gear='music magic: his deep throat-song, rippling rings of force that crack the ground'),
    'unorthodox-spirit': dict(
        name='Orc ghost-jug brawler', body='hunk', archetype_family='genki',
        twist="keeps his war-ancestor's ghost in a sealed rum jug and uncorks it for a brawl",
        personality='rowdy, merry, loud, loyal',
        expression='a merry, tusky grin',
        clothing_family='non-revealing, body-hugging', clothing_subtype='straining laced shirt',
        clothing='a tight rust-red shirt laced at the throat and straining over his broad chest and arms, a leather jug sling, tight black breeches with a visible bulge at the crotch, heavy boots',
        colors=[['jug clay', '#b0703a'], ['ghost green', '#6ae0a0'], ['rust red', '#9a3a24']],
        gear='a sealed clay rum jug, a huge grinning orc-ancestor ghost bursting from it to throw a punch'),
}

EDITS['negotiation'] = dict(name='Orc silent haggler', archetype_family='kuudere',
    twist='names one price, folds his arms and outwaits everyone at the table',
    personality='silent, patient, immovable; amused under the stone face',
    expression='a flat, unblinking stare',
    clothing_subtype='closed caftan',
    clothing='a long closed dark-green wool caftan belted with a wide amber sash over his broad belly, a tall sable fur hat, soft riding boots',
    colors=[['caftan green', '#2e4a34'], ['sable fur', '#4a3a2e'], ['sash amber', '#d89a2a']],
    gear='a notched tally stick and a heavy coin purse',
    change='persona and look: Negotiation was a smiling schemer in a fine coat in four races (rule 7 spread)')
EDITS['alchemy'] = dict(name='Orc soup-pot alchemist', archetype_family='foodie',
    twist='brews every potion like a soup and tastes as he goes',
    personality='happy-go-lucky, hungry, messy, oddly brilliant',
    expression='a happy, sloppy grin',
    gear='a belt of glass vials and a big brass ladle dripping green brew',
    change='persona: Alchemy was genius scientist in three races (rule 7 spread)')
EDITS['tailoring'] = dict(name='Orc smuggler tailor', archetype_family='sly rogue',
    twist='sews contraband into every hem and charges extra for the pockets nobody finds',
    personality='sly, smooth, nimble-fingered; fond of a good lie',
    expression='a sly, sidelong smile',
    change='persona: Tailoring was strict perfectionist in three races (rule 7 spread)')
EDITS['leadership'] = dict(archetype_family='genki',
    twist='war chief who toasts every survivor by name before he toasts the win',
    change='family and twist wording: Leadership was daddy in three races (rule 7 spread); his feasting-chief persona reads genki')
EDITS['artistry'] = dict(archetype_family='narcissist',
    change='family only: Artistry was showman in three races (rule 7 spread); a vain bard who lives for applause reads narcissist')


# ---- critic pass (critic-men.json) ----
import json as _j
_SP = {s['skill']: s for s in _j.load(open('/home/irvan/airaider/experiments/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/specs/orc-man.json'))}
def oc(skill): return _SP[skill]['clothes']
def fix(key, why='', **kw):
    if key in NEW:
        NEW[key].update(kw); return
    e = EDITS.setdefault(key, {}); prev = e.get('change'); e.update(kw)
    e['change'] = (prev + '; ' if prev else '') + why

fix('leadership', 'military quota moved here off the crossbow and firearm rows, worn open; recoloured off the intimidation scheme',
    clothing_family='military', clothing_subtype='fur-collared coat worn open',
    clothing="a war-red officer's greatcoat with a black fur collar and bronze epaulettes worn open over his bare green chest, an iron gorget, a bone-white sash, tight black leather pants with a visible bulge at the crotch, iron-shod boots",
    colors=[['bone white', '#e8e0cc'], ['war red', '#a51d22'], ['bronze', '#a8783a']])
fix('intimidation', 'military quota moved here, fitted: cap and huge gauntlets; renamed off the catkin debt collector',
    name='Orc oathkeeper enforcer', clothing_family='military', clothing_subtype='buttoned uniform, cap and gauntlets',
    clothing='a buttoned black uniform jacket fitted tight over his massive chest, a black peaked cap, huge spiked iron gauntlets, a blood-red sash, tight black leather pants with a visible bulge at the crotch, iron-capped boots')
fix('two-handed-heavy', 'counts: armoured to balance the families; recoloured off the human and catkin rust-red/iron-grey',
    clothing_family='armored', clothing_subtype='barbarian fur and plate',
    clothing='a spiked iron breastplate over his chest, a shaggy fur mantle, a bone-white fur-trimmed waist wrap over tight black leather pants with a visible bulge at the crotch, iron greaves and heavy boots',
    colors=[['bone white', '#ece4d0'], ['war-paint blue', '#2a4a9a'], ['black', '#18181a']])
fix('holy', 'style: a plain censer read as Faith; now radiant',
    gear='a gold censer pouring radiant holy light, a halo of sunfire round his raised hand')
fix('alchemy', 'setting: the lab coat is modern',
    clothing="a long stained linen alchemist's smock worn open over his bare chest and gut, a leather belt of vials slung under his gut, snug dark trousers with a visible bulge at the crotch, copper-buckled boots",
    colors=[['linen white', '#f2f2ee'], ['acid green', '#8be02a'], ['copper', '#b8683a']])
fix('lightning-magic', 'setting: the copper-coil rod read as a Tesla coil',
    gear='an iron rod bound in copper rune bands, crackling with sparks')
fix('mining', 'setting: steel-toed boots are modern', clothing=oc('Mining').replace('steel-toed boots', 'iron-capped boots'))
fix('animal-companion', 'setting: "bulldozer" is a modern machine word',
    personality='easygoing, sleepy, warm; a battering ram when he charges in on his boar')
fix('animal-handling', "persona: the flock-follows-him twist doubled the dragonkin drover's; adults: bashful cue dropped",
    twist='shepherd who names every sheep after a fallen comrade',
    personality='shy, gentle, quiet; remembers every name', expression='a shy, gentle smile')
fix('dark-magic', 'persona: sells-out-the-crew twist repeated in five races',
    twist='gutter hexer who curses anyone who looks down on him, and keeps a list',
    personality='cynical, sly, petty; keeps score')
fix('smithing', 'look: six identical hammer-and-tongs smiths; colours: same orange hex as fire magic',
    name='Orc weaponsmith', gear='a red-hot axe-head on a small anvil and a sledge',
    colors=[['bronze', '#9a6e34'], ['slate', '#5a626a'], ['cream', '#efe4c8']])
fix('bow', 'setting: olive drab renamed',
    clothing=oc('Shooting').replace('olive-drab', 'reed-olive'),
    colors=[['reed olive', '#5b5e3a'], ['tan suede', '#b89a72'], ['feather white', '#f1efe9']])

fix('crossbow', clothing_family='revealing', clothing_subtype='open leather jerkin',
    clothing='an open sleeveless leather siege-crew jerkin over his huge sweaty chest, bare arms, a black cross-belt of bolts, tight olive breeches with a visible bulge at the crotch, heavy boots')
fix('firearm', clothing_family='skimpy', clothing_subtype='shirtless with pistol sash',
    clothing='bare-chested, a red headscarf, a wide red sash stuffed with pistols, tight white breeches with a visible bulge at the crotch, cuffed sea boots',
    colors=[['corsair red', '#b82830'], ['sea teal', '#1e6a72'], ['pistol brass', '#b89040']],
    gear='a brass blunderbuss and a brace of pistols in his sash')
fix('draconic', clothing_family='revealing', clothing_subtype='open coat over bare chest',
    clothing='an open gold-trimmed black coat over his bare green chest, a crown of curved dragon horns, tight black leather breeches with a visible bulge at the crotch, gold-banded boots',
    gear='a great curved blade, a golden dragon spirit roaring up from his horn crown')
fix('faith', clothing_family='armored', clothing_subtype='sleeveless mail shirt',
    clothing='a sleeveless mail shirt belted tight over his broad chest, grey ash prayer-marks painted on his bare arms, a stole embroidered with clan sigils, leather breeches, sandals',
    gear='a heavy ancestor-carved war staff, ash prayers smoking off his arms')
fix('elemental-magic', name='Orc four-rune warmage', body='hunk', archetype_family='cool guy',
    clothing_family='skintight', clothing_subtype='rune leathers',
    twist='calm war-mage who weaves all four elements without ever raising his voice',
    personality='calm, unhurried, dry; never breaks a sweat', expression='a cool, lazy half-smile',
    clothing='skintight black rune-traced leathers over his broad muscled chest and arms, the runes glowing in four colours, skintight leggings with a visible bulge at the crotch, wrapped boots',
    colors=[['rune black', '#1c1c22'], ['frost blue', '#6a9ad0'], ['ember', '#e0602a']],
    gear='bare hands weaving fire, frost and lightning into one spiral')
fix('spirit-nature', name='Orc stag-spirit shaman',
    twist='charges into battle beside a great spirit stag only he can see, and argues with it',
    clothing='bare-chested under a shaggy hide mantle hung with antler tines, a hide loincloth over snug shorts with a visible bulge at the crotch, ochre stripes on his arms, bone anklets, barefoot',
    colors=[['hide brown', '#7a5232'], ['ochre stripe', '#d0902a'], ['spirit teal', '#3ac0a0']],
    gear='an antler-tipped totem spear, a huge glowing teal spirit stag charging beside him')
fix('animal-companion', '', twist='battering-ram gentle giant, sleepy until he charges in on his boar')
