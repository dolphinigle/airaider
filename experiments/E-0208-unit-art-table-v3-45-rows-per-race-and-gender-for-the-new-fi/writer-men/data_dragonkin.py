FURRY = 'scales'

EDITS = {
    'bow': dict(gear='a tall horn-and-sinew longbow and a quiver of arrows',
                change='the old Shooting row becomes Bow: his crossbow is now a longbow (the Crossbow style has its own row)'),
    'leadership': dict(clothing_family='military', clothing_subtype='fitted buttoned officer coat',
                       change='his fitted officer coat with baldric moves to the new military family (rule 9)'),
    'alchemy': dict(archetype_family='ancient sage',
                    twist='claims he invented half the elixirs in the guild books, and is right about a third',
                    personality='pompous, brilliant, long-winded; delighted by every explosion',
                    expression='a pompous, self-satisfied grin',
                    change='persona only: four races had the same reckless self-testing alchemist (rule 7); look kept'),
    'natural-weapons': dict(name='Dragonkin pit escapee', archetype_family='bad boy',
                            twist='pit escapee who wears his broken shackles as trophies',
                            personality='savage, cocky, defiant; laughs at every chain',
                            gear='no weapon: he fights with his claws, fangs, horns and a heavy lashing tail',
                            change="Berserk row reused for Natural weapons: horns and tail added to his claws and fangs; persona off wild barbarian, and his twist doubled the human's and orc's"),
    'animal-companion': dict(twist='beast-tamer who claims what he tames, and coos at his wyvern',
                             personality='wild, commanding, possessive; claims every beast he tames, then coos at his wyvern',
                             gear='a rust-orange wyvern companion perched on his gauntlet',
                             change='wording only: the old word for his young wyvern tripped the table check; same character'),
}

SUB = {
    'two-handed-heavy': 'strap and spiked pauldron', 'polearm': 'open warlord coat', 'weapon-and-shield': 'plate with crest shield',
    'dual-wield': 'studded brigandine', 'single-weapon': 'kimono and hakama', 'unarmed': 'fighting trunks', 'bow': 'hooded hunting leathers',
    'throwing': 'crop top', 'fire-magic': 'open bolero', 'frost-magic': 'buttoned fur-trimmed court coat', 'lightning-magic': 'laced tight jerkin',
    'holy': 'paladin plate', 'dark-magic': 'hooded robe', 'animal-companion': 'harness', 'nature': 'bark kilt and vine cloak',
    'athletics': 'open work vest', 'mining': 'open vest with gold chains', 'cooking': 'apron over bare chest', 'crafting': 'tank top riding up',
    'tailoring': 'fitted waistcoat', 'survival': 'open fur-trimmed vest', 'artistry': 'doublet and striped hose', 'negotiation': "fur-collared greatcoat",
    'intimidation': 'studded jacket open over chest', 'lore': 'academy gown and cap', 'smithing': "harness and smith's apron", 'roguery': "thief's bodysuit",
    'animal-handling': "fitted drover's coat", 'doctor': "laced surgeon's tunic", 'alchemy': "buttoned alchemist's coat", 'natural-weapons': 'loincloth',
}

NEW = {
    'two-handed-graceful': dict(
        name='Dragonkin glaive dancer', body='hunk', archetype_family='lecher',
        twist='flirts with every opponent mid-duel and keeps score in kisses',
        personality='flirty, graceful, playful; vain about his footwork',
        expression='a sly, flirty smile, one eye half-closed',
        clothing_family='revealing', clothing_subtype='silk robe split open',
        clothing='a sleeveless jade silk robe split open down his pearl-scaled chest, a gold sash, tight white trousers with a visible bulge at the crotch, gold ankle cuffs, bare clawed feet',
        colors=[['jade silk', '#2a9a7a'], ['sash gold', '#e0b040'], ['pearl scale', '#e8e2d6']],
        gear='a long glaive with a crescent blade, twirled in elegant arcs'),
    'crossbow': dict(
        name='Dragonkin bodyguard arbalester', body='bara', archetype_family='loyal retainer',
        twist="bodyguard who carries a siege arbalest in one arm and his ward's luggage in the other",
        personality='steady, dutiful, deadpan, unshakeable',
        expression='a deadpan, watchful stare',
        clothing_family='military', clothing_subtype='buttoned guard uniform',
        clothing="a buttoned crimson guard's jacket with gold braid fitted tight over his huge bronze-scaled chest, a peaked cap between his horns, huge steel gauntlets, tight black breeches with a visible bulge at the crotch, tall boots",
        colors=[['guard crimson', '#a4182a'], ['braid gold', '#d4a83a'], ['bronze scale', '#9a6a3a']],
        gear='a huge steel siege arbalest braced on his hip'),
    'firearm': dict(
        name='Dragonkin powder-gunner', body='hunk', archetype_family='hot-blooded hero',
        twist='lights his fuses with his own breath and grins at the burn marks',
        personality='brash, hot-headed, reckless; loves the smell of powder',
        expression='a reckless, smoky grin',
        clothing_family='armored', clothing_subtype='cuirassier breastplate over buff coat',
        clothing='a blackened steel breastplate over a buff leather coat with the sleeves torn off at his scaled arms, a powder bandolier, tight buff breeches with a visible bulge at the crotch, tall cavalry boots',
        colors=[['blackened steel', '#3a3c40'], ['buff leather', '#c8a878'], ['flash orange', '#f07a1a']],
        gear='a pair of heavy wheellock pistols, a short hand cannon slung at his back'),
    'elemental-magic': dict(
        name='Dragonkin elemental hoard-lord', body='bara', archetype_family='aloof prince',
        twist='hoards the four elements the way his grandsire hoarded gold',
        personality='proud, possessive, regal, quick to anger',
        expression='a proud, possessive glare',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted court coat',
        clothing='a fitted purple-and-gold brocade court coat with a high collar buttoned tight over his huge scaled chest, tight dark breeches with a visible bulge at the crotch, gold-capped boots',
        colors=[['hoard purple', '#4a2a7a'], ['coin gold', '#e0b030'], ['ice white', '#eef0f4']],
        gear='four floating elemental orbs, fire, ice, stone and storm, circling him like a hoard'),
    'blood-magic': dict(
        name='Dragonkin blood warlock', body='hunk', archetype_family='sadistic villain',
        twist='tastes a drop from every foe he fells and swears he remembers each one',
        personality='silky, cruel, patient, amused',
        expression='a thin, cruel smile',
        clothing_family='skintight', clothing_subtype='laced bodysuit with half-cape',
        clothing='a skintight black leather bodysuit laced with blood-red cord over his obsidian-scaled chest, a high-collared crimson half-cape, skintight leggings with a visible bulge at the crotch, claw-tipped black gloves',
        colors=[['obsidian', '#121016'], ['contract red', '#b0142a'], ['parchment', '#e8dcc0']],
        gear='a curved obsidian dagger, his blood curling off it into whipping crimson chains'),
    'fae': dict(
        name='Dragonkin fae-bargained gentle', body='bara', archetype_family='innocent sweetheart',
        twist='big earnest dragon who keeps making fae bargains because they asked so nicely',
        personality='earnest, trusting, sweet, very strong',
        expression='a wide-eyed, earnest smile',
        clothing_family='revealing', clothing_subtype='open vest',
        clothing='an open moss-velvet vest over his bare lilac-scaled chest, a garland of fae flowers, tight cream breeches with a visible bulge at the crotch, a ribbon tied round one horn, bare clawed feet',
        colors=[['lilac scale', '#b090c8'], ['moss velvet', '#4a6a3a'], ['petal cream', '#f2e8d8']],
        gear='fae bargains: a ring of toadstools and pixie lights that binds his foes'),
    'spirit-nature': dict(
        name='Dragonkin moss-scaled shaman', body='musclegut', archetype_family='daddy',
        twist='lets forest spirits nest in the moss on his scales and scolds them like a father',
        personality='warm, slow, fatherly, grumbly',
        expression='a warm, sleepy grin',
        clothing_family='skimpy', clothing_subtype='bark kilt',
        clothing='bare-chested, moss and tiny ferns growing on his broad scaled shoulders and round belly, a bark kilt over snug leather shorts with a visible bulge at the crotch, wooden bead bracelets, bare clawed feet',
        colors=[['moss green', '#5a7a3a'], ['bark brown', '#6a4a2e'], ['firefly yellow', '#e8e070']],
        gear='a crooked root staff, glowing forest spirits swirling out of the moss on his shoulders'),
    'faith': dict(
        name='Dragonkin mountain monk', body='bara', archetype_family='zealot',
        twist="carries his order's relic shard up every mountain to pray at the top in the wind",
        personality='serene, devout, stubborn, kind',
        expression='a serene, devout half-smile',
        clothing_family='non-revealing, plain', clothing_subtype="monk's robes",
        clothing="long saffron monk's robes closed over his huge scaled chest, a heavy prayer-bead necklace, a rope belt, straw sandals",
        colors=[['saffron', '#e0902a'], ['monk maroon', '#6a1e24'], ['prayer jade', '#4aa080']],
        gear="a relic shard in a gold reliquary held up in prayer, a long iron monk's staff"),
    'draconic': dict(
        name='Dragonkin ancestor-dragon caller', body='hunk', archetype_family='stoic warrior',
        twist="speaks with his great-grandsire's spirit and has never once agreed with it",
        personality='stoic, proud, stubborn, dry',
        expression='a stern, unmoved stare',
        clothing_family='armored', clothing_subtype='dragon-crest plate',
        clothing='fitted bronze plate with wing-shaped pauldrons over his ash-scaled chest, a long violet tabard, scale tassets over tight leather breeches with a visible bulge at the crotch, clawed sabatons',
        colors=[['ancestor bronze', '#a8783a'], ['spirit violet', '#7a4ab8'], ['ash scale', '#8a8a90']],
        gear='a heavy greatsword, a vast ghostly ancestor dragon rising behind him'),
    'unorthodox-melee': dict(
        name='Dragonkin anvil swinger', body='bara', archetype_family='golden himbo',
        twist="swings the camp anvil on a chain because nobody told him it's for forging",
        personality='sunny, simple, mighty; proud of his chain',
        expression='a beaming, toothy grin',
        clothing_family='armored', clothing_subtype='riveted iron plate',
        clothing='a riveted iron breastplate strapped over his orange-scaled chest, heavy iron pauldrons, a mail skirt over tight leather breeches with a visible bulge at the crotch, iron-capped boots',
        colors=[['forge iron', '#4a4c50'], ['scale orange', '#e07030'], ['chain silver', '#b0b4b8']],
        gear="a blacksmith's anvil on a heavy chain"),
    'unorthodox-ranged': dict(
        name='Dragonkin rocketeer', body='musclegut', archetype_family='genki',
        twist='launches fire-rockets at enemies and at weddings alike',
        personality='festive, loud, reckless; delighted by every bang',
        expression='a delighted, open-mouthed laugh',
        clothing_family='non-revealing, body-hugging', clothing_subtype="quilted gunner's jacket",
        clothing="a fitted red quilted gunner's jacket buttoned tight over his broad scaled chest and round belly, a rocket quiver on his back, tight black trousers with a visible bulge at the crotch, padded boots",
        colors=[['firework red', '#cc2c2c'], ['spark yellow', '#f0d040'], ['smoke grey', '#707078']],
        gear='a bamboo launcher of fire-arrow rockets, one streaking out in sparks'),
    'unorthodox-magic': dict(
        name='Dragonkin mirror mage', body='hunk', archetype_family='narcissist',
        twist='hoards mirrors and casts through every one he looks handsome in',
        personality='vain, theatrical, charming, insufferable',
        expression='a preening smirk at his own reflection',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted doublet',
        clothing='a fitted silver-and-teal brocade doublet buttoned tight over his scaled chest, a mirror-studded belt, tight teal hose with a visible bulge at the crotch, polished boots',
        colors=[['mirror silver', '#d0d8e0'], ['teal brocade', '#1e7a80'], ['glint gold', '#e8c860']],
        gear='mirror magic: a gilt hand mirror throwing shards of light as blades and copies of himself'),
    'unorthodox-spirit': dict(
        name='Dragonkin haunted-coin steward', body='bara', archetype_family='smiling schemer',
        twist='pays his debts in haunted coins and smiles when the ghosts come to collect',
        personality='smooth, courteous, patient, chilling',
        expression='a smooth, courteous smile',
        clothing_family='uniform, body-hugging', clothing_subtype="steward's tailcoat",
        clothing="a fitted black steward's tailcoat with gold buttons tight over his huge scaled chest, a white cravat, a coin-purse chain, tight black trousers with a visible bulge at the crotch, polished shoes",
        colors=[['steward black', '#18181c'], ['ghost-coin gold', '#c8b050'], ['specter blue', '#7ac8e8']],
        gear='a purse of haunted gold coins, pale coin-ghosts swirling out to seize the foe'),
}

EDITS['survival'] = dict(archetype_family='tsundere',
    change='family only: Survival was bishop cynic in three races (rule 7 spread); insulting you while handing you the best cut reads tsundere')
EDITS['smithing'] = dict(name='Dragonkin forge showman', archetype_family='showman',
    twist='hammers to a crowd and quenches every blade with a flourish and a bow',
    personality='showy, proud, loud; sweats for an audience',
    expression='a showy, sweaty grin',
    change="persona: Smithing was craftsman in three races, and his blade-naming twist echoed the elf forgemaster's (rule 7 spread)")


# ---- critic pass (critic-men.json) ----
import json as _j
_SP = {s['skill']: s for s in _j.load(open('/home/irvan/airaider/experiments/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/specs/dragonkin-man.json'))}
def oc(skill): return _SP[skill]['clothes']
def fix(key, why='', **kw):
    if key in NEW:
        NEW[key].update(kw); return
    e = EDITS.setdefault(key, {}); prev = e.get('change'); e.update(kw)
    e['change'] = (prev + '; ' if prev else '') + why

fix('weapon-and-shield', 'military quota moved here off the crossbow row: a bodyguard in a fitted cavalry jacket',
    clothing_family='military', clothing_subtype='fitted cavalry jacket and gorget',
    clothing="a fitted cobalt cavalry jacket with brass frogging buttoned tight over his broad scaled chest, a brass gorget, brass-trimmed gauntlets, a cream half-cape on one shoulder, tight dark leather breeches with a visible bulge at the crotch, tall boots")
fix('alchemy', 'adults: "ancient sage" implied an elder dragonkin', name='Dragonkin vain alchemist', archetype_family='narcissist')
fix('lightning-magic', 'adults: apprentice, primer and sheepish cues read young; now a grown hedge-mage',
    name='Dragonkin hedge storm-caller', archetype_family='nice guy',
    twist='hedge-mage who never finished his training, scorches the tents and apologises to each one',
    personality='earnest, warm, careless with power, sorry about it', expression='a rueful, lopsided grin, a scar across his jaw',
    gear='crackling violet lightning in his bare clawed hands')
fix('fire-magic', 'adults: "runaway" read young; look: the third bolero',
    twist='circus fire-breather who walked out on his ringmaster and bows after every kill',
    clothing_subtype='sash wrap across bare chest',
    clothing="a fire-dancer's red silk sash wrapped across his bare scaled chest, gold armlets, low-slung black silk trousers with a visible bulge at the crotch, gold-capped boots",
    colors=[['flame orange', '#f08a2a'], ['ash grey', '#7c7c80'], ['gold', '#d4a32c']])
fix('natural-weapons', 'his shackles were in the twist but not the outfit', clothing=oc('Berserk') + ', broken iron manacles with dangling chain links on both wrists')
fix('dual-wield', "persona: the itemised-bill joke copied the elf dual-wield",
    twist='sellsword who fights for whoever is losing, because they pay double',
    personality='cold, mercenary, dryly funny')
fix('unarmed', 'persona: an arena champion with a belt copied the catkin one',
    name='Dragonkin harbour boxer', archetype_family='stoic warrior',
    twist='silent harbour bare-knuckle boxer who never says a word in the ring',
    personality='silent, rough, steady; quietly generous', expression='a flat, unbothered stare',
    clothing_subtype='fighting shorts',
    clothing='black fighting shorts cut high on his thick thighs with a visible bulge at the crotch, a rope belt, white tape wrapped round his fists and ankles, his scaled chest bare',
    gear='taped bare fists')
fix('frost-magic', "persona: a lonely kuudere ice king copied the elf one",
    archetype_family='cool guy', twist='winter envoy who negotiates truces in a blizzard',
    personality='cool, courtly, unflappable')
fix('lore', 'persona: the bard-correcting pedant repeated three races',
    twist='maps every battlefield to the inch and bills for the copies',
    personality='exacting, pompous, tireless')
fix('cooking', 'persona and look: the feed-the-recruits papa repeated four races, the white apron and mustard two',
    name='Dragonkin pit-roast master', archetype_family='showman',
    twist='pit-roast master who cooks with his own breath and takes a bow',
    personality='showy, warm, loud; proud of his fire', expression='a broad, showy grin',
    clothing='a charcoal leather apron tied over his bare scaled chest and gut, a flame-red bandana, rolled-up charcoal trousers with a visible bulge at the crotch, sturdy boots',
    colors=[['charcoal', '#2e2c2c'], ['flame red', '#c82a1e'], ['bone', '#e8dfc8']],
    gear='a long carving knife and a whole roast on a spit, his breath-fire licking it')
fix('intimidation', 'colours: black, blood red and iron was the intimidation scheme in five races',
    clothing=oc('Intimidation').replace('a blood-red cravat', 'an emerald cravat'),
    colors=[['black leather', '#161213'], ['emerald', '#1f6a4a'], ['silver', '#c0c4c8']])
fix('crafting', 'look and setting: tank top and the catkin\'s exact tool-belt-and-drill gear',
    clothing=oc('Crafting').replace('a tight olive tank top riding up', 'a short sleeveless olive canvas smock riding up'),
    gear="a clockwork lock he is tuning and a jeweller's loupe")
fix('smithing', 'colours: the ember orange copied the two-handed scheme',
    colors=[['copper', '#b87333'], ['soot', '#282624'], ['cream', '#f0e6d0']])
fix('throwing', 'setting: "crop top" read modern',
    clothing=oc('Throwing').replace('a sleeveless teal crop top tied at the ribs', 'a short sleeveless teal tunic knotted up at the ribs'))
fix('roguery', 'persona: sells-out-the-crew twist repeated in five races',
    twist='cutpurse who steals back whatever the company gets robbed of, plus interest')

fix('crossbow', clothing_family='armored', clothing_subtype='brigandine and open helm',
    clothing='an open-faced steel helm between his horns, a riveted brigandine over his huge bronze-scaled chest, steel gauntlets, tight black breeches with a visible bulge at the crotch, tall boots')
fix('firearm', clothing_family='non-revealing, body-hugging', clothing_subtype='buttoned buff coat',
    clothing='a fitted buff leather coat buttoned to the collar, the sleeves torn off at his scaled arms, a powder bandolier, tight buff breeches with a visible bulge at the crotch, tall cavalry boots')
fix('blood-magic', clothing_family='armored', clothing_subtype='blackened half-plate',
    clothing='blackened half-plate over his obsidian-scaled chest, blood runes painted on his bare scaled arms, a high-collared crimson half-cape, tight black leather breeches with a visible bulge at the crotch, black greaves')
fix('spirit-nature', clothing_family='revealing', clothing_subtype='open hooded mantle',
    clothing='an open moss-green hooded mantle, hood down, over his bare chest, moss and tiny ferns growing on his scaled shoulders and round belly, fitted leather breeches with a visible bulge at the crotch, wooden bead bracelets, bare clawed feet')
fix('athletics', 'adults: blushing cue dropped', expression='a flustered, annoyed scowl')
fix('tailoring', 'adults: bashful cue dropped', expression='a quiet, gentle smile')
