FURRY = 'none'

EDITS = {
    'leadership': dict(clothing_family='military', clothing_subtype='officer coat, open at the collar',
                       change='his crimson officer coat with epaulettes moves to the new military family (rule 9)'),
    'beast-form': dict(name='Human beastblood brawler', archetype_family='bad boy',
                       twist='cursed brawler who lets the beast out on purpose and enjoys it far too much',
                       personality='cocky, wild, reckless; grins as the beast takes over, then carries the wounded off the field',
                       expression='a wild, fanged battle grin, eyes blazing gold',
                       gear='no weapon: mid-swing his forearms thicken and split into black horn-and-bone claws, his eyes burn gold and a ridge of dark wolfish hackles rises along his spine',
                       change='Berserk row reused for Beast form (D-0580): the greataxe becomes a mid-fight transformation; persona moved off wild barbarian so the six races differ'),
}

NEW = {
    'two-handed-graceful': dict(
        name='Human zweihander master', body='hunk', archetype_family='cool guy',
        twist='fencing-school master who never raises his voice or his pulse',
        personality='calm, precise, dryly amused; corrects your footwork mid-duel',
        expression='a cool, faint half-smile',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted fencing doublet',
        clothing='a fitted slate-grey fencing doublet buttoned to the collar and tight across his broad chest and shoulders, a crimson silk sash, tight black breeches with a visible bulge at the crotch, tall cuffed black boots, black leather fencing gloves',
        colors=[['slate grey', '#5d6670'], ['crimson silk', '#a3172d'], ['jet black', '#16151a']],
        gear='a long flame-bladed zweihander with parrying hooks, held light and high with easy finesse'),
    'crossbow': dict(
        name='Human arbalest sergeant', body='bara', archetype_family='stoic warrior',
        twist='drill sergeant who counts every bolt back into the case after a fight',
        personality='gruff, exacting, steady under fire, quietly proud of his squad',
        expression='a hard, level stare under the cap peak',
        clothing_family='military', clothing_subtype='buttoned regimental uniform',
        clothing='a buttoned rifle-green regimental jacket with brass buttons straining across his huge chest and arms, a white cross-belt, a stiff peaked cap, huge steel gauntlets, tight buff breeches with a visible bulge at the crotch, tall black boots',
        colors=[['rifle green', '#2b4a34'], ['brass', '#b88a3a'], ['buff', '#d9c49a']],
        gear='a heavy steel arbalest with a windlass crank, a bolt case at his hip'),
    'firearm': dict(
        name='Human deserter musketeer', body='hunk', archetype_family='heartless sellsword',
        twist='deserter who sells his musket to whichever army pays first and still wears the last one\'s coat',
        personality='smirking, lazy, unflappable, loyal only to his wages',
        expression='a lazy, lopsided smirk',
        clothing_family='military', clothing_subtype='officer coat open over the chest',
        clothing='a faded royal-blue musketeer\'s coat with tarnished silver epaulettes hanging open over his bare chest, a powder-horn baldric across it, a red waist sash, tight grey breeches with a visible bulge at the crotch, cuffed buccaneer boots, a battered tricorne',
        colors=[['faded royal blue', '#3a5a98'], ['tarnished silver', '#9aa0a6'], ['sash red', '#b8282e']],
        gear='a long flintlock musket with a bayonet, and a brace of pistols in his sash'),
    'elemental-magic': dict(
        name='Human four-winds magus', body='bara', archetype_family='hot-blooded hero',
        twist='hothead who never could pick one element, so he throws all four at once',
        personality='loud, impatient, fearless; burns hot and forgives fast',
        expression='a fierce, eager grin, brows knit',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted battle-robe',
        clothing='a sleeveless quilted battle-robe quartered in four colours, cut tight across his huge chest, a wide leather belt hung with four elemental charms, tight dark trousers with a visible bulge at the crotch, wrapped boots',
        colors=[['ember red', '#c8402a'], ['sea teal', '#2a8a8a'], ['storm violet', '#6a4aa8']],
        gear='a quarterstaff capped with four stones, fire, ice, stone and lightning swirling round it at once'),
    'blood-magic': dict(
        name='Human blood rake', body='hunk', archetype_family='lecher',
        twist='blood-mage rake who seals every pact with a cut palm and a wink',
        personality='charming, decadent, teasing; dangerous when bored',
        expression='a slow, flirty smirk, one brow raised',
        clothing_family='skintight', clothing_subtype='tight leathers with half-cape',
        clothing='a skintight oxblood leather doublet laced open at the throat, skintight black leather breeches with a visible bulge at the crotch, a short black half-cape, a silver chalice hooked to his belt, thin red scars across both palms',
        colors=[['oxblood', '#6a1020'], ['jet', '#121014'], ['chalice silver', '#c4c8cc']],
        gear='a slim silver bloodletting knife, ribbons of his own blood whipping into crimson blades in the air'),
    'fae': dict(
        name='Human changeling courtier', body='lean', archetype_family='smiling schemer',
        twist='traded his shadow to a fae queen and wears her glamour like a new cologne',
        personality='silky, playful, slippery; never quite says yes',
        expression='a dreamy, knowing smile',
        clothing_family='non-revealing, plain', clothing_subtype='long coat',
        clothing='a long moss-green velvet frock coat buttoned from throat to waist, a cravat of silver lace, fitted cream trousers, soft grey boots, a ring of tiny white hawthorn flowers in his hair',
        colors=[['moss velvet', '#3f5a2e'], ['silver lace', '#d0d4d8'], ['lilac', '#b49ad0']],
        gear='a hawthorn wand, silver moths and will-o\'-wisps of fae glamour drifting round him'),
    'spirit-nature': dict(
        name='Human wolf-spirit shaman', body='bara', archetype_family='wild barbarian',
        twist='tribal shaman who runs with a pack of spirit wolves and howls back when they call',
        personality='fierce, proud, earthy; laughs from the belly',
        expression='a fierce, open-mouthed grin',
        clothing_family='skimpy', clothing_subtype='loincloth',
        clothing='bare-chested, a silver wolf-pelt mantle over his shoulders with the head pushed back as a hood, bone-bead necklaces across his huge chest, a hide loincloth over snug hide shorts with a visible bulge at the crotch, ochre handprints on his arms, wrapped shins',
        colors=[['ochre', '#c27a2c'], ['pelt silver', '#a3a29b'], ['bone', '#e8dfc8']],
        gear='a carved wolf-skull totem staff, ghostly blue spirit wolves loping round him'),
    'faith': dict(
        name='Human pilgrim knight', body='bear', archetype_family='zealot',
        twist="carries his saint's knucklebone in a reliquary and confesses other men's sins for them",
        personality='solemn, devout, gentle with the weak, unshakable',
        expression='a calm, devout gaze, lips moving in prayer',
        clothing_family='armored', clothing_subtype='pilgrim mail',
        clothing='a long mail hauberk over his barrel chest under a plain undyed pilgrim\'s tabard with a red cross, a scallop-shell badge, a rope belt, a gilt reliquary on a chain at his chest, heavy boots',
        colors=[['undyed wool', '#d8ccb0'], ['pilgrim red', '#9c2a22'], ['gilt', '#c49a3a']],
        gear='a gilt reliquary raised in one hand, a heavy flanged mace in the other, prayer beads wound round his wrist'),
    'draconic': dict(
        name='Human dragon-blood prince', body='hunk', archetype_family='aloof prince',
        twist="disinherited prince whose family's dragon pact skipped his elder brother and chose him",
        personality='proud, cool, regal; contemptuous of anyone who bows',
        expression='a cool, superior look down his nose',
        clothing_family='armored', clothing_subtype='dragon-scale plate',
        clothing='a fitted black dragon-scale cuirass moulded to his chest, gold-edged pauldrons, a crimson half-cape, scale tassets over tight black leather breeches with a visible bulge at the crotch, black greaves',
        colors=[['dragon black', '#1a1a22'], ['ember gold', '#d9a32a'], ['royal crimson', '#9e1b2c']],
        gear='a longsword wreathed in a coiling red dragon spirit that roars over his shoulder'),
    'unorthodox-melee': dict(
        name='Human anchor bosun', body='musclegut', archetype_family='genki',
        twist="boisterous bosun who swings the ship's anchor on its chain and sings shanties over the din",
        personality='loud, jolly, rowdy, generous with the rum',
        expression='a huge open-mouthed laugh',
        clothing_family='uniform, plain', clothing_subtype="sailor's slops (workwear)",
        clothing='a striped navy-and-white sailor\'s shirt stretched over his broad chest and round belly, sleeves shoved up over tattooed forearms, a red neckerchief, tight canvas sailor\'s trousers rolled at the calf with a visible bulge at the crotch, bare feet',
        colors=[['navy stripe', '#1e2c5a'], ['sail white', '#f0ede4'], ['rope tan', '#b89a6a']],
        gear="a heavy iron ship's anchor on a long chain"),
    'unorthodox-ranged': dict(
        name='Human bolas hunter', body='bara', archetype_family='bishop cynic',
        twist='steppe exile who tangles his pursuers in bolas and leaves them to the wolves',
        personality='taciturn, sour, sharp-eyed; quietly hungry for a home',
        expression='a cold, sideways sneer',
        clothing_family='skimpy', clothing_subtype='shirtless with bottoms',
        clothing='bare-chested under a short hide shoulder cape, a horsehair-tasselled belt, tight felt riding trousers tucked into soft felt boots with a visible bulge at the crotch, leather forearm guards',
        colors=[['steppe felt', '#c9b28a'], ['horse brown', '#5a3a24'], ['sky turquoise', '#3aa0a8']],
        gear='whirling three-weighted leather bolas, more coiled on his belt'),
    'unorthodox-magic': dict(
        name='Human tattoo warlock', body='bara', archetype_family='bad boy',
        twist='ex-convict whose prison tattoos crawl off his skin and fight for him',
        personality='cocky, dangerous, wry; loyal once you have earned it',
        expression='a cocky, challenging grin',
        clothing_family='revealing', clothing_subtype='open chest',
        clothing='a sleeveless black leather vest hanging open over a huge chest and arms covered in living ink tattoos, a broken iron manacle on one wrist, tight grey canvas trousers with a visible bulge at the crotch, heavy black boots',
        colors=[['ink black', '#101014'], ['tattoo teal', '#1e8a8a'], ['rust iron', '#8a4a2a']],
        gear='ink magic: black tattoo serpents and blades peeling off his arms and lashing out'),
    'unorthodox-spirit': dict(
        name='Human bone-casting gravedigger', body='musclegut', archetype_family='jaded cynic',
        twist="gravedigger who casts his grandfather's knucklebones and argues with whatever answers",
        personality='dry, deadpan, morbidly funny, unafraid of the dead',
        expression='a tired, deadpan half-frown',
        clothing_family='revealing', clothing_subtype='open chest',
        clothing='a long patched grave-black coat hanging open over his bare chest and round belly, a rope belt, a grey wool scarf, tight earth-brown trousers with a visible bulge at the crotch, muddy boots',
        colors=[['grave black', '#1f1d24'], ['earth brown', '#6b5236'], ['candle yellow', '#e8c45a']],
        gear='a grave spade and a fistful of ancestor knucklebones cast in the air, pale ghost hands rising where they land'),
}

EDITS['survival'] = dict(twist='bitter survivor of a hard upbringing who trusts no one',
                         personality='terse, wary, bitter; trusts no one after a hard life on the road',
                         change='wording only: the old twist named his early years, a youthful word for the table check; same character')

SUB = {
    'frost-magic': 'frost-rimed plate with fur mantle', 'mining': 'undershirt riding up, overalls',
    'tailoring': 'open tailcoat over sheer shirt', 'nature': 'leaf wrap kilt', 'lightning-magic': 'wrap top and leggings',
    'dark-magic': 'velvet doublet and hose', 'animal-handling': 'riding suit with leather plates',
    'throwing': 'rolled-sleeve shirt and vest', 'animal-companion': 'linen shirt, vest, fur mantle',
    'holy': 'fitted cassock', 'two-handed-heavy': 'gambeson laced open', 'single-weapon': 'poet shirt open to the navel',
}

EDITS['frost-magic'] = dict(archetype_family='tsundere',
    twist='frozen-hearted jarl who swears he hates the stray kitten he keeps warm under his mantle',
    personality='gruff, cold-spoken, proud; soft underneath and caught at it',
    expression='a cold glare with a faint, betraying blush',
    change='persona: Frost was kuudere in three races (rule 7 spread); his kitten-warming gap reads tsundere')


# ---- critic pass (critic-men.json) ----
import json as _j
_SP = {s['skill']: s for s in _j.load(open('/home/irvan/airaider/experiments/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/specs/human-man.json'))}
def oc(skill): return _SP[skill]['clothes']
def fix(key, why='', **kw):
    if key in NEW:
        NEW[key].update(kw); return
    e = EDITS.setdefault(key, {}); prev = e.get('change'); e.update(kw)
    e['change'] = (prev + '; ' if prev else '') + why

fix('mining', 'setting: modern hi-vis colour and undershirt replaced',
    clothing=oc('Mining').replace('a tight sweat-darkened grey undershirt', 'a sweat-dark sleeveless linen shirt'),
    colors=[['grimy grey', '#6e6c68'], ['canvas brown', '#8a6a44'], ['lantern orange', '#f2701e']])
fix('survival', 'setting and counts: olive drab renamed; shirt laced shut (non-revealing, body-hugging) to free a revealing slot',
    clothing_family='non-revealing, body-hugging', clothing_subtype='laced shirt and fur mantle',
    clothing='a grey fur mantle over his shoulders, a fitted lichen-olive linen shirt laced to the throat and tight across his scarred chest, brown leather suspenders, tight brown leather pants with a visible bulge at the crotch, fur-wrapped boots',
    colors=[['fur grey', '#8a8a86'], ['lichen olive', '#5c5f3a'], ['brown', '#6a4528']])
fix('negotiation', 'hotness kept in the fit: shirt buttoned so the plain family stays plain',
    clothing=oc('Negotiation').replace('unbuttoned to show his chest', 'buttoned to the collar'))
fix('doctor', 'plain family stays plain (shirt buttoned); crimson swapped off the leadership scheme',
    clothing='a tailored white long coat with sage-green cuffs over a sage-green shirt buttoned to the collar, the sleeves rolled up over his forearms, fitted sage-green trousers, polished brown boots',
    colors=[['white', '#f4f4f0'], ['sage green', '#8aa58a'], ['linen brown', '#8a6a4a']])
fix('dark-magic', 'style: crimson blood-prince read as Blood magic; now a shadow prince',
    name='Human shadow prince',
    clothing=oc('Dark Magic').replace('black-and-crimson', 'black-and-violet').replace('open crimson royal mantle', 'open violet royal mantle'),
    colors=[['black velvet', '#17121a'], ['shadow violet', '#4a2a6a'], ['ermine white', '#f2efe8']],
    gear='black shadow tendrils coiling from his ringed hand')
fix('crafting', 'style: the repeating crossbow read as the Crossbow style',
    gear="a half-built brass siege-engine model and a heavy engineer's hammer")
fix('animal-handling', 'adults: the wooden practice sword and dreaming-squire cues read young',
    twist='thirty-year-old stable hand who still dreams of knighthood',
    personality='eager, earnest, hardworking; a grown man who still dreams of knighthood',
    gear='a coiled rope halter and a notched old arming sword')
fix('leadership', 'expression now matches the jovial personality', expression='a roaring, jovial grin')
fix('polearm', 'persona: heartless-sellsword halberdier doubled the wolfkin one',
    archetype_family='bad boy', twist='landsknecht carouser who drinks his pay before the battle and fights hungover',
    personality='rowdy, boozy, brave; cheerful in a brawl', expression='a hungover, cocky grin')
fix('smithing', 'persona: scowl-and-blush smith copied the wolfkin one',
    twist='proud smith who sings at the anvil and prices by how well you sing back',
    personality='cocky, loud, proud; sings at the anvil', expression='a sweaty, proud grin')
fix('cooking', 'persona: feeds-the-recruits twist repeated in four races, and "youngest" read young',
    twist='deadpan grump who rates every meal he serves out of ten and never gives above a six',
    personality='deadpan, grumpy, jaded; secretly proud of his stew')
fix('intimidation', 'military quota moved here off the firearm row (one look per key): an enforcer in a torn regimental coat',
    clothing_family='military', clothing_subtype='regimental coat worn open',
    clothing='a black regimental coat with the sleeves torn off, hanging open over his tattooed pecs and abs, tarnished brass epaulettes, a blood-red sash, tight black leather pants with a visible bulge at the crotch, iron-studded black boots',
    colors=[['regiment black', '#16141a'], ['bruise plum', '#5a2a4a'], ['tarnished brass', '#9a7a3a']])

# new rows: one look per key across races
fix('firearm', clothing_family='skimpy', clothing_subtype='shirtless with bandolier',
    clothing='bare-chested and powder-blackened, a crossed powder-horn bandolier over his chest, a red waist sash, tight grey breeches with a visible bulge at the crotch, cuffed boots, a battered tricorne',
    colors=[['powder black', '#2a2826'], ['bandolier tan', '#b08a5a'], ['sash red', '#b8282e']],
    twist="deserter who sells his musket to whichever army pays first, and kept none of their coats")
fix('draconic', clothing_family='revealing', clothing_subtype='open mantle, tattooed chest',
    clothing='an open crimson mantle over his bare chest, tattooed with a green dragon that flares alive when he fights, a gold torc, tight black leather breeches with a visible bulge at the crotch, black boots',
    colors=[['dragon green', '#2e7a4a'], ['torc bronze', '#a8783c'], ['mantle crimson', '#8e1a2a']],
    gear='a longsword; the dragon tattoo on his chest tears free as a living green dragon spirit')
fix('spirit-nature', name='Human raven-spirit shaman', clothing_family='revealing', clothing_subtype='open feathered hide coat',
    twist='shaman whose spirit ravens bring him every rumour on the field before it happens',
    clothing='an open hide coat fringed with black raven feathers over his bare chest, bone-bead necklaces, tight hide trousers with a visible bulge at the crotch, ochre handprints on his arms, wrapped shins',
    colors=[['raven blue-black', '#22283a'], ['ochre', '#c27a2c'], ['bone', '#e8dfc8']],
    gear='a carved staff topped with a raven skull, a storm of ghostly spirit ravens wheeling round him')
fix('unorthodox-spirit', clothing_family='uniform, plain', clothing_subtype="gravedigger's smock (workwear)",
    clothing="a sleeveless grey canvas gravedigger's smock over his broad chest and round belly, a rope belt, tight earth-brown trousers with a visible bulge at the crotch, muddy boots")
fix('frost-magic', '', expression='a cold glare that keeps slipping at the corners')
fix('lore', 'adults: blushing and bashful cues dropped',
    twist='shy bookish giant who goes quiet when asked to read aloud, then reads like thunder',
    personality='shy, gentle, bookish; a voice like thunder once he starts', expression='a soft, reserved half-smile')
fix('faith', clothing="a long mail hauberk over his barrel chest under a plain undyed pilgrim's tabard with a red saltire, a scallop-shell badge, a rope belt, a gilt reliquary on a chain at his chest, heavy boots")
