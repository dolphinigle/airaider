FURRY = 'furry'

EDITS = {
    'natural-weapons': dict(change='Berserk row reused as Natural weapons; he already fights with claws and fangs, so only the key changes'),
    'alchemy': dict(archetype_family='cool guy',
                    twist='unflappable brewer who walks away from every explosion without looking back',
                    personality='cool, calm, smug, unflappable',
                    expression='a cool, unbothered smirk',
                    change='persona only: four races had the same reckless self-testing alchemist (rule 7); look kept'),
}

SUB = {
    'two-handed-heavy': 'harness with short cape', 'polearm': 'gorget and pauldron over bare chest',
    'weapon-and-shield': 'barbarian fur and mail', 'dual-wield': 'samurai lamellar', 'single-weapon': 'open cavalry jacket',
    'unarmed': 'open leather vest', 'bow': 'quiver strap and half-cloak', 'throwing': 'crossed straps and open vest',
    'fire-magic': 'armored leathers with short cape', 'frost-magic': 'tunic slit open, fur mantle',
    'lightning-magic': 'spiked pauldrons and chains', 'holy': 'paladin plate', 'dark-magic': 'tight leathers under long coat',
    'animal-companion': 'hide jerkin', 'nature': 'tunic and shawl', 'athletics': 'open sleeveless work shirt',
    'mining': 'workwear', 'cooking': 'bib apron over bare fur', 'crafting': 'fitted work tunic', 'tailoring': 'deep-V vest',
    'survival': 'buttoned greatcoat', 'artistry': 'open sequined bolero', 'negotiation': 'plunging fitted waistcoat',
    'leadership': "captain's plate", 'intimidation': 'straps and chain', 'lore': 'academy coat', 'smithing': 'apron over bare fur',
    'roguery': 'hooded tight leathers', 'animal-handling': 'riding leathers with chaps', 'doctor': 'open white coat',
    'alchemy': "fitted alchemist's coat", 'natural-weapons': 'loincloth',
}

NEW = {
    'two-handed-graceful': dict(
        name='Wolfkin zweihander noble', body='slender', archetype_family='aloof prince',
        twist="disowned heir who fights with his grandfather's zweihander and his grandmother's manners",
        personality='cool, refined, haughty; secretly lonely',
        expression='a cool, haughty glance down the muzzle',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted doublet',
        clothing='a fitted silver-grey brocade doublet buttoned high and close over his slim silver-furred chest, a white lace collar, a black velvet half-cape, tight black hose with a visible bulge at the crotch, tall polished boots',
        colors=[['noble silver', '#b8bcc4'], ['velvet black', '#18161c'], ['heraldic blue', '#2a4a8a']],
        gear="an heirloom zweihander with a ring guard, held point-high with a fencer's finesse"),
    'crossbow': dict(
        name='Wolfkin gatehouse sergeant', body='hunk', archetype_family='loyal retainer',
        twist='gatehouse sergeant who has never let a stranger through unasked, nor forgotten a face',
        personality='gruff, watchful, dutiful; softer than he looks',
        expression='a stern, narrowed stare',
        clothing_family='military', clothing_subtype='buttoned watch uniform',
        clothing='a buttoned dark-grey watch jacket fitted tight over his broad furry chest with a cream chest-fur ruff at the collar, a peaked cap between his ears, huge iron gauntlets, a red sash, tight grey breeches with a visible bulge at the crotch, tall boots',
        colors=[['watch grey', '#4a4e56'], ['sash red', '#b02a2a'], ['cream fur', '#eadfc8']],
        gear='a heavy windlass crossbow, a bolt case at his hip'),
    'firearm': dict(
        name='Wolfkin grenadier', body='bara', archetype_family='bad boy',
        twist='rowdy grenadier who lights his fuses off his own pipe and grins at the bang',
        personality='rowdy, reckless, cocky; loves a loud fight',
        expression='a cocky, fanged grin round a pipe',
        clothing_family='military', clothing_subtype='grenadier coat open over the chest',
        clothing="a blue grenadier's coat with red facings hanging open over his huge furry chest, a tall mitre cap between his ears, a bandolier of grenadoes, tight white breeches with a visible bulge at the crotch, black gaiters",
        colors=[['grenadier blue', '#2a3e7a'], ['facing red', '#c0282e'], ['match-cord orange', '#e07a2a']],
        gear='a long flintlock musket on his shoulder and a lit grenado in his other paw'),
    'elemental-magic': dict(
        name='Wolfkin war mage', body='hunk', archetype_family='jaded cynic',
        twist='burnt-out war mage who throws whichever element is closest to hand',
        personality='tired, sardonic, lethal, unimpressed',
        expression='a tired, sardonic stare',
        clothing_family='skintight', clothing_subtype='bodysuit under open coat',
        clothing='a skintight charcoal battle-mage bodysuit traced with four-colour rune lines over his furry chest and arms, a long open grey coat, tight leggings with a visible bulge at the crotch, wrapped boots',
        colors=[['ash charcoal', '#34343a'], ['rune cyan', '#3ac0d0'], ['ember orange', '#e86a2a']],
        gear='a battered iron staff, fire, frost, stone and lightning sparking off it all at once'),
    'blood-magic': dict(
        name='Wolfkin blood-moon hexer', body='bara', archetype_family='wild barbarian',
        twist="howls at the blood moon and paints his sigils in the enemy's blood",
        personality='feral, gleeful, savage, theatrical',
        expression='a gleeful, fang-baring leer',
        clothing_family='skimpy', clothing_subtype='harness',
        clothing='a black leather harness over his bare furry chest daubed with red sigils, a crimson loincloth over tight black shorts with a visible bulge at the crotch, bone arm cuffs, bare paws',
        colors=[['moon crimson', '#9a1424'], ['harness black', '#141214'], ['bone', '#e2d8c2']],
        gear='a jagged bone dagger, a swirling crimson blood moon hanging over his raised paw'),
    'fae': dict(
        name='Wolfkin wild-hunt rider', body='hunk', archetype_family='kuudere',
        twist="sworn to the fae's wild hunt; cold to all, warm only under the full moon",
        personality='cool, aloof, few words; wild underneath',
        expression='a cool, distant stare, eyes glowing faintly',
        clothing_family='revealing', clothing_subtype='long coat open over the chest',
        clothing='a long silver-embroidered black coat hanging open over his bare furry chest, a circlet of antlers and briars between his ears, tight dark leggings with a visible bulge at the crotch, tall boots',
        colors=[['hunt black', '#1a1820'], ['moon silver', '#d4d8e0'], ['briar green', '#3a6a3a']],
        gear='a silver hunting horn and a spear of glamour light; spectral fae hounds run at his heel'),
    'spirit-nature': dict(
        name='Wolfkin moon-spirit shaman', body='bear', archetype_family='gentle giant',
        twist='big quiet shaman whose spirit wolves sleep curled on his feet',
        personality='calm, warm, slow-spoken, deeply patient',
        expression='a calm, gentle smile',
        clothing_family='non-revealing, plain', clothing_subtype='hide robes',
        clothing='long layered hide robes closed to the throat over his big stocky bear-type wolf frame, a bead-and-feather mantle, a woven sash, fur boots',
        colors=[['hide tan', '#b08a5a'], ['moonstone blue', '#8aa8d0'], ['feather black', '#2a2628']],
        gear='a staff hung with feathers and moonstones, ghostly blue spirit wolves circling him'),
    'faith': dict(
        name='Wolfkin shrine pilgrim', body='bara', archetype_family='earnest rookie',
        twist='newly sworn pilgrim knight who walks to every shrine on the road and makes the whole company kneel with him',
        personality='earnest, devout, stubborn, warm',
        expression='a solemn, earnest look',
        clothing_family='armored', clothing_subtype='pilgrim mail and surcoat',
        clothing="a heavy mail hauberk over his huge furry chest, a white surcoat with a black wolf's-head cross, a rope belt hung with prayer tokens, steel greaves",
        colors=[['surcoat white', '#f0eee8'], ['pilgrim black', '#1e1e22'], ['prayer red', '#a82a2a']],
        gear="a heavy pilgrim's staff topped with an iron relic cage, prayer beads wound round his paw"),
    'draconic': dict(
        name='Wolfkin dragonfire mercenary', body='hunk', archetype_family='heartless sellsword',
        twist='sold his howl to a dragon spirit for fire in his lungs, and now rents the fire out by the hour',
        personality='cold, mercenary, smirking, businesslike',
        expression='a cold, smug smirk, smoke curling from his jaws',
        clothing_family='armored', clothing_subtype='dragon-scale lamellar',
        clothing='a black dragon-scale lamellar cuirass over his broad furry chest, a single red-lacquered pauldron, scale tassets over tight leather breeches with a visible bulge at the crotch, iron greaves',
        colors=[['scale black', '#201c20'], ['lacquer red', '#b02020'], ['ember yellow', '#f0b030']],
        gear="a curved war-sword, and dragon fire roaring from his jaws in the shape of a dragon's head"),
    'unorthodox-melee': dict(
        name='Wolfkin meteor-hammer lunk', body='bara', archetype_family='golden himbo',
        twist='swings his meteor hammer in circles until he forgets which way the enemy was',
        personality='sunny, simple, cheerful, big-hearted',
        expression='a goofy, beaming grin',
        clothing_family='non-revealing, body-hugging', clothing_subtype='straining laced shirt',
        clothing='a tight short-sleeved mustard work shirt laced shut and straining over his huge furry chest and arms, a wide leather belt, tight brown leather breeches with a visible bulge at the crotch, wrapped boots',
        colors=[['mustard', '#d8a828'], ['hammer iron', '#5a5e64'], ['saddle leather', '#6a4a30']],
        gear='a heavy iron meteor hammer: a spiked ball on a long chain'),
    'unorthodox-ranged': dict(
        name='Wolfkin harpoon whaler', body='hunk', archetype_family='nice guy',
        twist='sea-dog whaler who reels in every foe, and every comrade who falls overboard',
        personality='friendly, steady, salty, dependable',
        expression='a broad, friendly grin',
        clothing_family='non-revealing, body-hugging', clothing_subtype='tight knit jumper',
        clothing='a tight cable-knit sea-grey jumper hugging his broad furry chest and arms, a yellow oilskin coat tied round his waist, tight canvas trousers with a visible bulge at the crotch, sea boots',
        colors=[['sea grey', '#6a7a86'], ['oilskin yellow', '#e8c030'], ['harpoon rust', '#9a4a2a']],
        gear='a shoulder-braced harpoon launcher, the barbed harpoon on a long rope'),
    'unorthodox-magic': dict(
        name='Wolfkin war-drummer', body='musclegut', archetype_family='genki',
        twist='booming drummer whose rhythm spells set the camp dancing and the enemy stumbling',
        personality='joyful, loud, rhythmic, contagious',
        expression='a huge, joyful howl of a laugh',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted laced tunic',
        clothing='a fitted red wool tunic laced tight over his broad furry chest and round belly, a drum sling across it, tight black trousers with a visible bulge at the crotch, fur-topped boots',
        colors=[['drum red', '#b8342a'], ['drumskin cream', '#ecdcbc'], ['drum wood', '#7a4a2a']],
        gear='music magic: a big war drum at his hip, each beat a ring of force rolling out'),
    'unorthodox-spirit': dict(
        name='Wolfkin mask-staff shaman', body='musclegut', archetype_family='daddy',
        twist='carries a staff of carved ancestor masks and lets each one take its turn to talk',
        personality='easygoing, wry, fatherly; a bit of a ham',
        expression='an easy, crooked grin',
        clothing_family='non-revealing, plain', clothing_subtype='robes',
        clothing='a long plain russet robe closed over his broad furry chest and belly, a bead sash, fur-lined boots',
        colors=[['russet', '#8a3a22'], ['mask ochre', '#d0a050'], ['spirit green', '#5ad0a0']],
        gear='a tall staff hung with carved ancestor masks, ghostly faces flying from them to bite'),
}

EDITS['doctor'] = dict(archetype_family='kuudere',
    twist='clinical medic who patches you up without a word, then quietly checks on you at night',
    personality='cool, clinical, quiet; caring only where nobody sees',
    expression='a cool, clinical look',
    change='persona: Doctor was genius scientist in three races (rule 7 spread)')


# ---- critic pass (critic-men.json) ----
import json as _j
_SP = {s['skill']: s for s in _j.load(open('/home/irvan/airaider/experiments/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/specs/wolfkin-man.json'))}
def oc(skill): return _SP[skill]['clothes']
def fix(key, why='', **kw):
    if key in NEW:
        NEW[key].update(kw); return
    e = EDITS.setdefault(key, {}); prev = e.get('change'); e.update(kw)
    e['change'] = (prev + '; ' if prev else '') + why

fix('leadership', 'military quota moved here off the crossbow row: the fitted captain, peaked cap and huge gauntlets',
    clothing_family='military', clothing_subtype='buttoned uniform, cap and gauntlets',
    clothing="a buttoned steel-blue captain's uniform jacket fitted tight over his big furry chest, a peaked cap between his ears, huge steel gauntlets, a white fur-trimmed cape, fitted dark breeches with a visible bulge at the crotch, tall black boots")
fix('holy', 'look: a sun mace in three races', gear='a great tower shield blazing with holy light, a short mace at his hip')
fix('smithing', 'look: six identical hammer-and-tongs smiths; he is a bladesmith now',
    name='Wolfkin bladesmith', gear='a glowing blade lifted from the quench in long tongs, steam rising')
fix('doctor', 'setting: the red-cross armband is modern; look: the third white-coat doctor',
    clothing_subtype="open field-medic's jerkin",
    clothing="an open field-medic's leather jerkin over his furry chest, blood-spattered rolled linen sleeves, a red healer's sash knotted at the hip, slim trousers with a visible bulge at the crotch, brown boots",
    colors=[['field leather', '#7a5634'], ['linen', '#e8e0cc'], ['healer red', '#b03030']])
fix('cooking', 'persona and look: a jolly foodie in white apron and mustard copied the elf cook',
    name='Wolfkin smoke-pit butcher', archetype_family='bad boy',
    twist='smoke-pit butcher who brawls anyone who calls his brisket dry',
    personality='rowdy, smoky, proud; quick with a cleaver', expression='a smoky, fanged smirk',
    clothing="a heavy black leather butcher's apron over his bare furry chest and belly, a soot-grey neckerchief, tight charcoal trousers with a visible bulge at the crotch, heavy boots",
    colors=[['smoke charcoal', '#3a3634'], ['coal red', '#c03a22'], ['hickory brown', '#7a4a2a']],
    gear='a heavy cleaver and a smoking rack of ribs')
fix('athletics', 'persona: a pay-counting himbo log-hauler repeated two races; setting: denim',
    name='Wolfkin river hauler', archetype_family='tsundere',
    twist='river-ferry hauler who drags boats upstream and growls at anyone who offers to help',
    personality='gruff, proud, strong; kind and furious about it', expression='a gruff scowl, ears back',
    clothing='a sleeveless rust-orange work shirt open over his furry chest, woad-dyed canvas work breeches tight at the hips with a visible bulge at the crotch, a wide tan leather belt, leather wrist wraps, scuffed work boots',
    colors=[['rust orange', '#c4561e'], ['woad blue', '#4a6a8c'], ['tan leather', '#b08354']],
    gear='a long towing rope coiled over one shoulder and an iron boat hook')
fix('intimidation', 'colours: black, blood red and iron was the intimidation scheme in five races',
    clothing=oc('Intimidation').replace('a blood-red cloak', 'an ash-grey cloak, ochre war-paint stripes across his chest fur'),
    colors=[['bone', '#e4d8c0'], ['ash', '#6e6a66'], ['ochre war paint', '#c8862a']])
fix('frost-magic', 'wording: the twist said cocoa, the personality spiced milk',
    twist='prickly frost mage who scowls at thanks and leaves warm spiced milk by your tent')
fix('negotiation', 'persona: a second loan-shark schemer after the human one',
    name='Wolfkin horse-fair dealer', archetype_family='gentleman',
    twist='horse-fair dealer who swears on his mother for every sale',
    personality='charming, courteous, silver-tongued; honest about one time in three', expression='a warm, winning smile',
    gear='a ledger and a fine silver-bitted bridle')

fix('crossbow', clothing_family='non-revealing, body-hugging', clothing_subtype='fitted gambeson',
    clothing="a fitted padded grey gambeson laced tight over his broad furry chest with a cream chest-fur ruff at the collar, a watchman's lantern at his belt, iron vambraces, tight grey breeches with a visible bulge at the crotch, tall boots")
fix('faith', name='Wolfkin vigil knight', clothing_subtype='mail with candle pauldrons',
    twist='newly sworn vigil knight who keeps watch the night before every battle, singing hymns under his breath',
    clothing='a heavy mail hauberk over his huge furry chest, a white surcoat, steel pauldrons with lit candles fixed on them, a rope belt, steel greaves',
    gear='a battered hymnal held open and a heavy longsword, candlelight flaring holy as he sings')
fix('unorthodox-melee', name='Wolfkin meteor-hammer performer', archetype_family='showman',
    twist='festival meteor-hammer performer who never quite stopped performing',
    personality='showy, sunny, loud; plays to the crowd', expression='a showy, beaming grin',
    clothing='a tight short-sleeved violet performer\'s shirt laced shut and straining over his huge furry chest and arms, a gold-fringed sash, tight brown leather breeches with a visible bulge at the crotch, wrapped boots',
    colors=[['festival violet', '#6a3a9a'], ['hammer iron', '#5a5e64'], ['ribbon gold', '#e0b840']])
fix('unorthodox-ranged', clothing_subtype='tight wool sea-smock',
    clothing='a tight wool sea-smock hugging his broad furry chest and arms, a tarred sailcloth coat tied round his waist, tight canvas trousers with a visible bulge at the crotch, sea boots',
    colors=[['sea grey', '#6a7a86'], ['tar black', '#2a2826'], ['harpoon rust', '#9a4a2a']],
    gear='a hand-thrown barbed whaling harpoon on a long rope')
fix('survival', 'setting: oilskin swapped for a period waxed-leather coat',
    clothing=oc('Survival').replace('oilskin', 'waxed-leather'), colors=[['waxed brown', _SP['Survival']['colors'][0][1]]] + _SP['Survival']['colors'][1:])
fix('smithing', 'adults: blushing cue dropped',
    twist='gruff smith who growls when thanked, then quietly forges you a better one',
    personality='proud, grumpy, prickly; secretly generous', expression='a grumpy scowl, ears flat')
fix('roguery', 'adults: no old wolfkin men', twist='burnt-out guild thief stealing only to pay a dead partner\'s debts',
    personality=_SP['Roguery']['personality'].replace('old-guild', 'guild'))
fix('animal-handling', 'adults: blushing and bashful cues dropped',
    twist='farmhand who goes quiet at praise and sleeps beside sick foals',
    personality='sweet, gentle, earnest, steady', expression='a warm, gentle smile')
