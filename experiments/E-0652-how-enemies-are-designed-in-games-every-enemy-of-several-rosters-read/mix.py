"""E-0652 step 5: the proposed enemy mix (Claude's draft, for the designer) -> mix.json. python3 -B mix.py
The person and monster share of each type comes from the member lists the designer approved (points 287 to 292; the 1,680 rows of docs/design/enemy-concepts-data.json); the games' shares from count.py; the rest is proposed here."""
import collections, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(HERE + '/../../docs/design/enemy-concepts-data.json')); M = {}
T = [dict(name=t['name'], race=bool(t['faction']), people=round(sum(r['people'] for r in t['rows']) / len(t['rows']) * 48), members=[[m[0], m[1]] for m in t['members']], cols=[c for _, c in t['palette']]) for t in D['types']]   # 48 = 16 roles x 3 ranks; each has 2 versions
FEW = {'Skeletons', 'Zombies', 'Golems', 'Constructs'}   # the designer: 'undead should be mostly undead with 1-2 necromancers' (D-1103): 2 of 48, not the old 5
for t in T: t['people'] = 2 if t['name'] in FEW else t['people']
M['types'] = sorted(T, key=lambda t: (-t['race'], -t['people'], t['name']))
M['men'] = ['warlord or tyrant', 'cold killer', 'brute who loves to smash', 'berserker', 'black knight, fallen hero', 'bad boy, thug', 'silent enforcer', 'sadist', 'arrogant noble', 'smiling schemer', 'zealot', 'mocking duelist', 'seducer', 'masked stranger', 'mad genius', 'old war veteran', 'spellbound puppet']   # a menu, not shares
M['women'] = ['femme fatale', 'cruel mistress', 'cold killer', 'warlord or queen', 'wicked witch', 'haughty noble', 'mad laughing one', 'amazon bruiser', 'smiling schemer', 'silent guardian', 'berserker', 'fallen heroine', 'zealot', 'mocking trickster', 'masked stranger', 'spellbound puppet']   # a menu, not shares
M['bodymen'] = [['hunk', 35.3], ['bara', 31.1], ['musclegut', 13.3], ['bear', 7.9], ['lean', 4.7], ['mature', 4.2], ['slender', 3.5]]; M['bodywomen'] = [['curvy', 37.3], ['slender', 27.4], ['voluptuous', 23.2], ['athletic', 9.9], ['thick', 2.2]]
WEAR = {
 "Catfolk Bazaar": "Silks, sashes, open vests and gold jewellery. The guards wear light mail.",
 "Dragon Throne": "Gilded scale armour and court silks that leave the scales showing.",
 "Eastern Empire": "Lamellar armour for the ranks, robes and silk dresses for the court.",
 "Elven Woods": "Leaf-green leather, bare arms and thighs, light engraved armour.",
 "Northern Jarldom": "Furs, mail and leather, bare chests on the berserkers.",
 "Orc Horde": "Loincloths, straps, war paint and rough iron plates.",
 "Southern Isles": "Sarongs, open shirts, sashes and bare feet. Little metal.",
 "Western Kingdom": "Plate and mail with tabards. Doublets and gowns for the nobles.",
 "Wolfkin Tribes": "Furs, hide and bone. Little armour, a lot of fur showing.",
 "Bandits": "Stolen, mismatched clothes: open coats, patched leather, the odd breastplate.",
 "Ensorcelled thralls": "Harnesses, collars, cuffs and very little else. Leather and corsets on the masters.",
 "Greenskins": "Scrap armour, hide and rags.",
 "Inquisitors": "Blessed plate, long coats and fitted white uniforms. Torn robes on the penitents.",
 "Slavers": "Leather coats, straps and boots. Battered gladiator gear on the warrior thralls.",
 "Cultists": "Hooded robes, open or slit, masks and painted skin. Armour only on the champions.",
 "Soldiers": "Uniform armour nearly everywhere, heaviest on the knights.",
 "Tribesmen": "Loincloths, feathers, beads, body paint and wooden masks.",
 "Vampires": "Fine old court clothes, open shirts and low gowns. Thin collared wear on their thralls.",
 "Demons": "Bare skin, horns and straps. Black armour on the nobles, almost nothing on the succubi and incubi.",
 "Devils": "Tailored suits, gowns and dark ornate plate.",
 "Eldritch": "Wet wrappings, shell and old sea finery on the deep ones. Ragged robes on the prophets.",
 "Celestials": "White drapes, gold plate and bare shoulders.",
 "Ghosts": "What they died in: uniforms, gowns, old mail.",
 "Mermen": "Shells, pearls, nets and coral armour over bare scales.",
 "Dragons": "Scale and bronze on the dragonkin, scavenged bits on the kobolds.",
 "Gargoyles": "Carved stone drapery and carved stone armour.",
 "Plants": "Petals, leaves, vines and bark. Simple woven robes on the druids.",
 "Spirits": "Old ceremonial dress of their people, thin and drifting.",
 "Slimes": "Their own slime shaped like clothes, or things they have swallowed.",
 "Insects": "Shell and spun silk.",
 "Beasts": "None on the animals. Hides and furs on the beastmasters.",
 "Constructs": "None: the plates are the body. Work leathers and brass on the artificers.",
 "Golems": "None: clay, iron or stitched skin. Rune-marked aprons on the rune-binders.",
 "Skeletons": "The rusted armour or rags they were buried in. Grave robes on the necromancers.",
 "Zombies": "The torn clothes of who they were: farmer, guard, bride. Robes on the corpse-callers."
}   # clothes follow the faction, then the role (the designer: 'same with clothes, it should make sense')
assert set(WEAR) == {t['name'] for t in T}
FEEL = {
 "Catfolk Bazaar": "Sly, rich and dangerous.",
 "Dragon Throne": "Proud and majestic.",
 "Eastern Empire": "Cool and disciplined.",
 "Elven Woods": "Beautiful and cold.",
 "Northern Jarldom": "Fierce and rowdy.",
 "Orc Horde": "Brutal, huge and sure of winning.",
 "Southern Isles": "Bold and carefree, quick to draw a blade.",
 "Western Kingdom": "Noble, cool and arrogant.",
 "Wolfkin Tribes": "Wild and close as a pack.",
 "Bandits": "Rough, cocky bad boys and girls.",
 "Ensorcelled thralls": "Seductive and eerie, with empty or adoring eyes.",
 "Greenskins": "Savage and mischievous. The small goblins can be cute.",
 "Inquisitors": "Stern, righteous and frightening.",
 "Slavers": "Cruel and smug.",
 "Cultists": "Eerie and fanatical.",
 "Soldiers": "Cool, hard and professional.",
 "Tribesmen": "Wild, proud and scary behind the masks.",
 "Vampires": "Elegant, seductive and cold.",
 "Demons": "Scary brutes, seductive succubi and incubi, cute spiteful imps.",
 "Devils": "Charming and sinister. Pit devils are plainly scary.",
 "Eldritch": "Eerie and wrong. The horrors are the scariest things in the game.",
 "Celestials": "Beautiful, distant and merciless.",
 "Ghosts": "Eerie and sad, some beautiful.",
 "Mermen": "Beautiful merfolk, scary sharkfolk and sea beasts.",
 "Dragons": "Cool and majestic. Kobolds can be cute.",
 "Gargoyles": "Cool and still, then suddenly scary.",
 "Plants": "Beautiful dryads and scary, hungry plants.",
 "Spirits": "Beautiful and strange, the small ones cute.",
 "Slimes": "Often cute, sometimes eerie. Slime people are playful.",
 "Insects": "Sleek and scary. The spider women are seductive.",
 "Beasts": "Cool and powerful, a few cute until they bite.",
 "Constructs": "Cool and cold, a little eerie.",
 "Golems": "Huge, cool and unstoppable.",
 "Skeletons": "Scary and cool, like old champions.",
 "Zombies": "Scary and grim, never comic."
}   # 'same with scary etc, it should make sense not forced': no shares for looks, poses or villain kinds
assert set(FEEL) == set(WEAR)
for t in T: t['wear'], t['feel'] = WEAR[t['name']], FEEL[t['name']]
for k in ('bodymen', 'bodywomen'): s = sum(x[1] for x in M[k]); assert abs(s - 100) < .6, (k, s)
n = sum(t['people'] for t in T); M['total'] = dict(types=len(T), all=len(T) * 96, men=n, women=n, monsters=(len(T) * 48 - n) * 2); print(M['total']); json.dump(M, open(HERE + '/mix.json', 'w'), indent=1, ensure_ascii=False)
