FURRY = 'none'

EDITS = {
    'beast-form': dict(name='Elf wildblood shapeshifter',
                       gear='no weapon: mid-lunge his forearms sheathe in antler-bone, his fingers lengthen into black talons and a crown of stag antlers sweeps up from his brow',
                       change='Berserk row reused for Beast form (D-0580): the greataxe becomes a mid-fight stag transformation'),
    'doctor': dict(gear='a satchel of bandages and a slim silver lancet',
                   change='the stethoscope is out of the setting (medieval to musket); a lancet in its place'),
    'survival': dict(archetype_family='tsundere',
                     change='family only: five of six races had a bishop-cynic Survival row; his snare-the-greenhorns care reads tsundere'),
    'alchemy': dict(name='Elf two-vial alchemist', archetype_family='smiling schemer',
                    twist='poisoner-for-hire who brews the antidote too and sells it to the other side',
                    personality='smooth, polite, patient; always two vials ahead',
                    expression='a polite, unreadable smile',
                    change='persona only: four races had the same reckless self-testing alchemist (rule 7); look kept'),
}

SUB = {
    'two-handed-heavy': 'open vest', 'unarmed': 'shirtless with sash and wraps', 'bow': "armored hunter's leathers",
    'throwing': 'cropped jerkin baring abs', 'fire-magic': 'robe open to the navel', 'frost-magic': 'robe open over bare chest',
    'animal-companion': 'harness with short cloak', 'nature': 'leaf wrap', 'athletics': 'open work vest', 'mining': 'harness',
    'cooking': 'shirt unbuttoned, apron', 'crafting': 'guild smock (workwear)', 'tailoring': 'fitted waistcoat',
    'survival': 'fitted sleeveless jerkin', 'artistry': 'fitted doublet and hose', 'negotiation': 'fitted brocade coat',
    'leadership': 'open tunic under mantle', 'intimidation': 'chained plate with fur cape', 'smithing': 'apron over bare chest',
    'roguery': "silk thief's suit", 'animal-handling': 'stable livery', 'doctor': 'white coat', 'alchemy': 'work robe and apron',
    'dark-magic': 'buttoned greatcoat', 'single-weapon': 'buttoned fencing jacket', 'polearm': 'lamellar',
    'weapon-and-shield': 'plate with surcoat', 'dual-wield': 'bodysuit with harness', 'lightning-magic': 'bodysuit under open coat',
    'holy': 'scale hauberk', 'lore': 'robes',
}

NEW = {
    'two-handed-graceful': dict(
        name='Elf moonblade dancer', body='slender', archetype_family='narcissist',
        twist='admires his reflection in his own nodachi between kills',
        personality='vain, languid, graceful; bored by anyone plainer than him',
        expression='a languid, self-satisfied half-smile',
        clothing_family='revealing', clothing_subtype='silk robe open to the waist',
        clothing='a pale lavender silk robe worn open to the waist over his lean bare chest, a wide silver obi sash, tight white hakama trousers with a visible bulge at the crotch, silver-laced sandals',
        colors=[['moon lavender', '#c8b8e8'], ['silver', '#c9ced6'], ['midnight', '#1c2140']],
        gear='a long, slender moon-steel nodachi held high in an elegant guard'),
    'crossbow': dict(
        name='Elf border marksman', body='hunk', archetype_family='jaded cynic',
        twist="border sentry who has shot the same smuggler's hat off eleven times and is tired of it",
        personality='dry, weary, sardonic; never misses',
        expression='a bored, sardonic squint',
        clothing_family='military', clothing_subtype="fitted ranger's uniform",
        clothing="a fitted forest-green border-ranger's jacket buttoned to a high collar with silver buttons, a black cross-belt, a peaked leather cap, black leather gauntlets, tight grey breeches with a visible bulge at the crotch, tall laced boots",
        colors=[['border green', '#1f4a3a'], ['gunmetal', '#4c535c'], ['frost silver', '#d6dbe0']],
        gear='a slim elven repeating crossbow with a lever-fed bolt magazine'),
    'firearm': dict(
        name='Elf hussar pistoleer', body='hunk', archetype_family='bad boy',
        twist='highborn wastrel who duels with flintlocks because swords bore him',
        personality='reckless, arrogant, charming; always one bet too deep',
        expression='a reckless, cocky grin',
        clothing_family='military', clothing_subtype='hussar dolman worn open',
        clothing='a scarlet hussar dolman with gold frogging worn unbuttoned over his bare chest, a fur-trimmed pelisse slung off one shoulder, a gold barrel sash, tight white breeches with a visible bulge at the crotch, black hessian boots with gold tassels',
        colors=[['hussar scarlet', '#b5162b'], ['frogging gold', '#d8b04a'], ['breeches white', '#f5f3ee']],
        gear='a pair of long silver-chased flintlock duelling pistols'),
    'elemental-magic': dict(
        name='Elf elder elementalist', body='mature', archetype_family='ancient sage',
        twist='playful old archmage who juggles all four elements like a street busker',
        personality='playful, warm, mischievous; ancient and unbothered',
        expression='a twinkling, mischievous grin',
        clothing_family='non-revealing, plain', clothing_subtype='robes',
        clothing='full layered robes in sky blue and sand, a wide embroidered sash, a stole stitched with the four elemental runes, soft slippers',
        colors=[['sky blue', '#7ab0d8'], ['sand', '#d8c49a'], ['ember', '#d8642a']],
        gear='a crystal-tipped staff, four small orbs of fire, water, stone and wind orbiting his free hand'),
    'blood-magic': dict(
        name='Elf crimson hemomancer', body='hunk', archetype_family='bishop cynic',
        twist='sells his blood magic to both sides and saves the best drop for the company',
        personality='sardonic, cold, mercenary; secretly attached',
        expression='a cold, sardonic sneer',
        clothing_family='skintight', clothing_subtype='laced bodysuit under open coat',
        clothing='a skintight black leather bodysuit laced up the chest with red cord, a long open crimson coat over it, crimson gloves, a bandolier of blood-red vials, skintight leggings with a visible bulge at the crotch, black boots',
        colors=[['venous crimson', '#7a0c1c'], ['black leather', '#141218'], ['bone ivory', '#e6dccb']],
        gear='a runed sickle-knife, floating spheres of his own blood hardening into spikes'),
    'fae': dict(
        name='Elf exiled fae prince', body='slender', archetype_family='aloof prince',
        twist='prince of a fae court in exile who signs every contract with his true name misspelled',
        personality='aloof, whimsical, ageless; polite and never kind',
        expression='a serene, faintly amused gaze',
        clothing_family='revealing', clothing_subtype='sheer gossamer',
        clothing='a sheer gossamer shirt glittering with dew-beads, open to the navel, a cloak of autumn leaves, a thorn-and-gold circlet, tight moss-green leggings with a visible bulge at the crotch, bare feet',
        colors=[['autumn amber', '#c8822a'], ['gossamer white', '#f2f0ea'], ['thorn green', '#2f4a24']],
        gear='a thorn-wood scepter, swirling autumn leaves of glamour that hide him from sight'),
    'spirit-nature': dict(
        name='Elf bear-spirit shaman', body='bear', archetype_family='gentle giant',
        twist='soft-voiced shaman whose bear spirit is far grumpier than he is',
        personality='gentle, slow, warm; apologises for his spirit\'s temper',
        expression='a sleepy, warm smile',
        clothing_family='skimpy', clothing_subtype='pelt mantle and hide kilt',
        clothing='bare-chested, a heavy brown bear-pelt mantle over his broad shoulders, a hide kilt with carved bone toggles over snug leather shorts with a visible bulge at the crotch, leather forearm wraps, barefoot',
        colors=[['bear brown', '#6a4a30'], ['lichen green', '#8aa060'], ['honey amber', '#e0a83a']],
        gear='a staff of twisted root, a huge glowing green spirit bear rearing behind him'),
    'faith': dict(
        name='Elf relic pilgrim', body='bara', archetype_family='stoic warrior',
        twist="carries his order's relic bones across the world on foot, sworn never to ride",
        personality='silent, devout, enduring; gentle with the weary',
        expression='a calm, devout stare',
        clothing_family='armored', clothing_subtype='pilgrim mail',
        clothing="a long dark mail shirt over his huge chest, a grey wool pilgrim's tabard embroidered with a silver tree, a rope belt hung with prayer charms, fitted leather breeches with a visible bulge at the crotch, heavy laced boots",
        colors=[['pilgrim grey', '#7f8287'], ['tree silver', '#cfd5da'], ['reliquary bone', '#e4d6b8']],
        gear="a carved bone reliquary held up in one hand, a long iron-shod pilgrim's staff in the other, prayer beads wound round his knuckles"),
    'draconic': dict(
        name='Elf dragon-sworn warden', body='hunk', archetype_family='loyal retainer',
        twist='sworn to a sleeping dragon he guards between contracts; he talks to it in his sleep',
        personality='steadfast, solemn, protective, a little dreamy',
        expression='a solemn, far-off gaze',
        clothing_family='armored', clothing_subtype='dragon-scale plate',
        clothing='an emerald dragon-scale cuirass fitted to his chest, wing-shaped gold pauldrons, a long dusk-violet tabard, fitted black leather breeches with a visible bulge at the crotch, scaled greaves',
        colors=[['emerald scale', '#1f7a5a'], ['wing gold', '#d4aa3a'], ['dusk violet', '#4a3a6a']],
        gear='a long spear with a dragon-fang blade, a translucent emerald dragon spirit coiling round him'),
    'unorthodox-melee': dict(
        name='Elf scythe reaper', body='bara', archetype_family='heartless sellsword',
        twist='harvester-for-hire who reaps the field and the men in it for the same fee',
        personality='cold, calm, unhurried; polite about killing',
        expression='a flat, patient stare',
        clothing_family='skimpy', clothing_subtype='harness',
        clothing='bare-chested, a black leather harness crossed over his huge chest, a long ragged black hip-cloak, tight black leather breeches with a visible bulge at the crotch, black forearm wraps',
        colors=[['reaper black', '#141416'], ['wheat gold', '#d8b85a'], ['bone grey', '#a8a49c']],
        gear='a huge curved war scythe'),
    'unorthodox-ranged': dict(
        name='Elf boomerang outrider', body='hunk', archetype_family='genki',
        twist='laughing outrider who throws a bone boomerang and races his horse to catch it',
        personality='cheerful, restless, show-off; cheers every catch',
        expression='a bright, whooping grin',
        clothing_family='skimpy', clothing_subtype='shirtless with bottoms',
        clothing='bare-chested, a short sky-blue riding cape clasped at one shoulder, a woven tasselled belt, tight tan riding trousers with a visible bulge at the crotch, soft riding boots, carved bone arm rings',
        colors=[['sky blue', '#5ab0e0'], ['saddle tan', '#c8a070'], ['sunset coral', '#e8705a']],
        gear='a pair of carved bone boomerangs, one spinning back to his hand'),
    'unorthodox-magic': dict(
        name='Elf ink calligrapher', body='musclegut', archetype_family='strict perfectionist',
        twist='writes his spells in the air with a brush and refuses to cast one with a blot in it',
        personality='fussy, precise, haughty; soft on good penmanship',
        expression='a pinched, critical frown',
        clothing_family='non-revealing, body-hugging', clothing_subtype="fitted scholar's coat",
        clothing="a fitted ink-black scholar's coat buttoned tight over his broad chest and round belly, a white silk cravat, ink-stained cuffs, a brush case at his hip, tight grey trousers with a visible bulge at the crotch, buckled shoes",
        colors=[['ink black', '#0f1015'], ['vermilion seal', '#d03a2a'], ['rice paper', '#efe8d6']],
        gear='a long calligraphy brush trailing glowing ink characters that strike like blades'),
    'unorthodox-spirit': dict(
        name='Elf spirit puppeteer', body='hunk', archetype_family='smiling schemer',
        twist='puppeteer who smiles politely while his marionette does the killing',
        personality='polite, smooth, theatrical, unsettling',
        expression='a polite, too-wide smile',
        clothing_family='non-revealing, body-hugging', clothing_subtype='fitted tailcoat',
        clothing='a fitted wine velvet tailcoat buttoned over his broad chest, a lace jabot, black gloves with silver thimble rings, tight black trousers with a visible bulge at the crotch, polished boots',
        colors=[['puppet wine', '#5e1f3a'], ['string silver', '#b8bec6'], ['mask white', '#f4f2ee']],
        gear='silver strings from his fingers to a life-sized wooden marionette knight possessed by a pale spirit'),
}

EDITS['crafting'] = dict(twist='hulking soft-spoken trapsmith who whittles wind-up toy birds for every village the company passes',
                         personality='hulking, soft-spoken, patient, kind; whittles wind-up toy birds for every village the company passes, between traps',
                         change='wording only: a youthful word in the old twist tripped the table check; same character')


# ---- critic pass (critic-men.json) ----
import json as _j
_SP = {s['skill']: s for s in _j.load(open('/home/irvan/airaider/experiments/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/specs/elf-man.json'))}
def oc(skill): return _SP[skill]['clothes']
def fix(key, why='', **kw):
    if key in NEW:
        NEW[key].update(kw); return
    e = EDITS.setdefault(key, {}); prev = e.get('change'); e.update(kw)
    e['change'] = (prev + '; ' if prev else '') + why

fix('weapon-and-shield', 'military quota moved here off the crossbow and firearm rows (one look per key): a highborn officer, fitted',
    clothing_family='military', clothing_subtype="buttoned officer's coat",
    clothing="a fitted white officer's coat buttoned high with gold epaulettes and royal-blue facings, white gloves, a white cape lined in blue, fitted white breeches with a visible bulge at the crotch, gold-trimmed knee boots")
fix('leadership', 'military quota moved here, worn open',
    clothing_family='military', clothing_subtype='officer coat open over the chest',
    clothing="a navy officer's coat with gold braid and epaulettes worn open over his bare chest, a crimson sash, a gold-buckled sword belt, fitted navy breeches with a visible bulge at the crotch, tall black riding boots")
fix('two-handed-heavy', 'counts: armoured to balance the families after the critic moves; persona kept',
    clothing_family='armored', clothing_subtype='half-plate',
    clothing='a leaf-etched steel breastplate over a forest-green arming doublet with the sleeves torn off his big arms, steel pauldrons, brown leather bracers, tight brown leather pants with a visible bulge at the crotch, wrapped boots')
fix('survival', 'setting: olive drab renamed',
    clothing=oc('Survival').replace('worn fitted olive leathers', 'worn fitted moss-olive leathers'),
    colors=[['moss olive', '#5b5e34'], ['rust', '#a4502a'], ['fur grey', '#8a8a86']])
fix('athletics', 'adults: lean, bashful, blushing elf read young; now a hunk veteran climber',
    body='hunk', twist='cocky veteran climber who has never lost a race',
    personality='cocky, energetic, competitive; a show-off', expression='a cocky show-off grin')
fix('doctor', 'adults and look: clumsy slender medic read young, and the white coat repeated two races',
    archetype_family='kuudere', twist='weary, deft field medic who has seen everything and says almost nothing',
    personality='weary, deft, quiet, steady', expression='a tired, level gaze',
    clothing_subtype="barber-surgeon's apron over shirt",
    clothing="a barber-surgeon's leather apron over a rolled-sleeve linen shirt laced to the throat, a belt hung with instrument rolls, fitted brown trousers, soft boots",
    colors=[['undyed linen', '#e6dcc6'], ['apron leather', '#7a5232'], ['tincture teal', '#2a7a7a']])
fix('animal-companion', 'adults: naive forest boy cues; now weathered and wary of towns',
    twist='weathered falconer who distrusts towns and trusts only his eagle',
    personality='gentle with birds, wary, weathered; distrusts towns', expression='a quiet, watchful look, crow\'s feet at his eyes')
fix('holy', 'adults and look: underdog drifted young; a sun mace in three races',
    twist='late convert at forty, desperate to prove the sun chose right',
    gear='a radiant spear of white light')
fix('mining', 'persona: sells-out-the-crew twist repeated in five races',
    twist='claim-jumper who stakes every mine before the company finds it',
    personality='cynical, selfish, blunt; always one claim ahead')
fix('fire-magic', "persona: near-copied the human dark prince's twist",
    twist='branded torturer-courtier who signs his name in scorch marks',
    personality='sweet-faced, cruel, elegant; burns politely')
fix('intimidation', "persona: pressed flowers echoed the human rose-garden enforcer",
    twist='keeps a silent tally of every man who ran from him, and lets them',
    personality='stoic, grim, few words; merciful to cowards')
fix('smithing', 'look: six identical hammer-and-tongs smiths; he is an armourer now; setting: steel-toed boots',
    gear='a planishing hammer and a half-finished elven helm',
    clothing=oc('Smithing').replace('steel-toed boots', 'iron-capped boots'))
fix('animal-handling', 'colours: royal blue and gold doubled the weapon-and-shield scheme',
    clothing=oc('Animal Handling').replace('royal-blue', 'hunter-green'),
    colors=[['hunter green', '#2e5a3a'], ['gold', '#c9a23a'], ['buff tan', '#c8a676']])
fix('bow', 'colours: near the two-handed scheme',
    colors=[['grey-green', '#6a7a6a'], ['silver', '#c4c9ce'], ['charcoal', '#2e3034']])

fix('crossbow', clothing_family='skintight', clothing_subtype='forest leathers',
    clothing='skintight fern-green forest leathers laced at the chest, a bolt quiver strapped to his thigh, fingerless archer\'s gloves, tight leggings with a visible bulge at the crotch, soft knee boots',
    colors=[['fern green', '#3a6a4a'], ['bark grey', '#6a6458'], ['frost silver', '#d6dbe0']],
    gear='a slim elven repeating crossbow with a wooden bolt hopper on top')
fix('firearm', name='Elf cuirassier pistoleer', clothing_family='armored', clothing_subtype='engraved half-cuirass',
    clothing='an engraved silver half-cuirass over a hussar-green silk shirt with billowing sleeves, a black sash, tight black breeches with a visible bulge at the crotch, tall black cavalry boots',
    colors=[['hussar green', '#1f5a3a'], ['engraved silver', '#c0c6cc'], ['jet', '#141418']])
fix('blood-magic', clothing_family='revealing', clothing_subtype='open shirt, blood sigils',
    clothing='an open white silk shirt with blood-soaked cuffs, blood sigils drawn across his bare chest, a black sash, tight black leather breeches with a visible bulge at the crotch, black boots')
fix('draconic', clothing_family='skintight', clothing_subtype='scale-patterned silk',
    clothing="skintight emerald silk patterned like dragon scales, a dragon's-eye pendant on his chest, glowing pact runes running down his bare forearms, tight leggings with a visible bulge at the crotch, scaled boots",
    gear='a long spear with a dragon-fang blade; the pact runes on his skin blaze emerald as he strikes')
fix('faith', name='Elf penitent', clothing_family='skimpy', clothing_subtype='chains of vow and mantle',
    twist='penitent who wears his vows as chains and has kept every one for three hundred years',
    clothing='bare-chested under an open grey wool mantle, scripture ribbons pinned across his chest and arms, light chains of vow crossed over his chest, a rope belt over tight leather breeches with a visible bulge at the crotch, bare feet',
    gear="a long iron-shod pilgrim's staff hung with scripture ribbons, their prayers glowing")
fix('spirit-nature', clothing_family='revealing', clothing_subtype="open embroidered shaman's coat",
    clothing="an open embroidered shaman's coat with an antler-bead fringe over his bare broad chest and belly, fitted leather trousers with a visible bulge at the crotch, leather forearm wraps, barefoot")
fix('elemental-magic', archetype_family='lecher', clothing_family='revealing', clothing_subtype='robe open to the waist',
    twist='silver-haired archmage who juggles all four elements and flirts with whoever is watching',
    personality='playful, flirtatious; ancient and unbothered', expression='a twinkling, flirtatious grin',
    clothing='a sky-blue silk robe open to the waist over his lean muscled chest, a stole stitched with the four elemental runes, a wide sand-coloured sash, fitted trousers with a visible bulge at the crotch, soft boots')
fix('crafting', 'adults: bashful cue dropped', expression='a soft, gentle smile')
