"""E-0791: the 36 who party behind "Quest Complete", two of each people and gender (the designer, 1 January 2027); the game picks six by chance.
WHO: number -> (people-gender, one plain sentence). 1 to 6 are the first sheet (pieces-party.txt). Writes prompts/party-<sheet>.txt, six a sheet, in order."""
import json, pathlib
WHO = [
 ('orc-man', 'first sheet: green, roaring with laughter, a mug in each hand'), ('elf-woman', 'first sheet: loose red hair, dancing with both arms up'),
 ('wolfkin-man', 'first sheet: grey wolf in a blue cloak, howling a song, his mug up'), ('southerner-woman', 'first sheet: blue headscarf, playing a fiddle'),
 ('catkin-woman', 'first sheet: white braids, throwing gold coins'), ('northerner-man', 'first sheet: old, white beard, half armour, hugging a barrel'),
 ('orc-man', 'A huge clay-brown orc man with a shaved head, small tusks and a bare muscular chest under leather straps, banging a big drum hung at his belly.'),
 ('orc-woman', 'A strong, handsome moss-green orc woman with small neat tusks and a thick black mane, flexing one arm and pouring a mug of beer over her own head with the other, laughing.'),
 ('orc-woman', 'A tall olive-green orc woman with small tusks ringed in gold and dark red braids, in a fur-trimmed halter top, hoisting a whole roast piglet on a platter over her head and grinning.'),
 ('elf-man', 'A handsome elf man with long ears and long silver hair, his green shirt open over a lean chest, playing a lute with his eyes closed.'),
 ('elf-man', 'A broad, weathered elf man with long ears, short brown hair and stubble, in ranger leathers, whistling on two fingers, his other fist in the air.'),
 ('elf-woman', 'An elf woman with long ears and a black bob, in a dark green dress with bare shoulders, blowing a kiss and holding up a goblet of wine.'),
 ('dragonkin-man', 'A red-scaled dragonkin man, a dragon\'s head with horns and scales all over, his bronze vest open, breathing a small plume of fire into the air for show, a mug in his hand.'),
 ('dragonkin-man', 'A black-scaled dragonkin man, a dragon\'s head with long swept-back horns and scales all over, big and proud in a gold-trimmed coat, biting into a huge roast ham.'),
 ('dragonkin-woman', 'A dragonkin woman with human skin, curved ivory horns, long violet hair and a scaled tail, in a bronze-trimmed halter dress, spinning with a ribbon in each hand.'),
 ('dragonkin-woman', 'A brown-skinned dragonkin woman with a human face, short dark horns, a red ponytail and a scaled tail, in light leather armour, holding a captured enemy helmet high over her head.'),
 ('wolfkin-man', 'A husky-headed wolfkin man, black and white fur all over, blue eyes, bare furry chest under a fur collar, tongue out, shaking two tambourines.'),
 ('wolfkin-woman', 'A wolfkin woman with a human face and skin, grey wolf\'s ears and tail and wild grey hair, in furs and beads, head back in a howl, both fists up.'),
 ('wolfkin-woman', 'A tanned wolfkin woman with a human face, russet wolf\'s ears and tail and a long braid, grinning, gnawing a big meat bone, a mug in her other hand.'),
 ('catkin-man', 'An orange tiger catfolk man, a tiger\'s head and striped fur all over, huge and muscular in an open red silk vest, arms wide, singing at the top of his voice.'),
 ('catkin-man', 'A slim black panther catfolk man, a panther\'s head and black fur all over, gold earrings and a violet sash, smirking, juggling three oranges.'),
 ('catkin-woman', 'A brown-skinned catfolk woman with a human face, black cat\'s ears and tail and curly black hair, in a yellow crop top with bells, dancing with finger cymbals.'),
 ('northerner-man', 'A big Nordic man with a fair, ruddy face, a red-gold beard in braids and a hairy bare chest under a fur cloak, blowing foam off a drinking horn.'),
 ('northerner-woman', 'A tall Slavic woman with fair skin and long ice-blond hair, in a white fur hat and an open blue greatcoat, calmly raising a small glass, one eyebrow up.'),
 ('northerner-woman', 'A Nordic shieldmaiden with freckles and two copper braids, in mail, beating her round shield with the flat of an axe and shouting for joy.'),
 ('westerner-man', 'A handsome European knight with fair skin and honey-brown hair, in shining plate without his helmet, a wreath of flowers on his head, bashfully waving.'),
 ('westerner-man', 'A European man with fair skin, a dark pointed beard and a feathered musketeer\'s hat, bowing with one arm swept out, a wine bottle in the other hand.'),
 ('westerner-woman', 'A European woman with fair skin and golden ringlets, in a red ball gown with bare shoulders, standing proud and laughing behind an open fan.'),
 ('westerner-woman', 'A European woman with fair skin and short auburn hair, in a cook\'s apron over a low-cut blouse, holding up a big cake with both hands.'),
 ('easterner-man', 'A Japanese man with a black topknot, his dark blue kimono slipped off one muscular shoulder, sake cup held up, cheeks red from drink.'),
 ('easterner-man', 'A Chinese man with long black hair in a white wuxia robe, smiling, tossing his straw hat into the air.'),
 ('easterner-woman', 'A Korean woman with a long black braid, in a pink and green hanbok, clapping her hands over her head.'),
 ('easterner-woman', 'A Chinese woman with two black hair buns, in a red qipao, holding up a string of exploding firecrackers, one eye shut.'),
 ('southerner-man', 'A Mediterranean man with olive skin and dark curls, his white linen shirt open over a strong chest, clicking castanets over his head.'),
 ('southerner-man', 'A desert man with brown skin, a short black beard and an orange turban, open robe and gold bangles, tossing three daggers and laughing.'),
 ('southerner-woman', 'An Indian-style woman with brown skin and a long dark braid, in a turquoise choli and gold jewellery, dancing with one hand over her head.'),
]
HEAD = '''A sheet of {n} separate paper cut-outs for a finished medieval fantasy mercenary company game, in exactly the colour woodcut art of the attached sheet: bold carved dark brown outlines, flat ochre, brick red, muted blue, green and cream. They are {n} mercenaries of the same company at the same victory party, each an adult, attractive, seen from the front from the head down to the thighs, as large as those on the attached sheet. All of them are new people:

{who}

Two rows of three, in that order, evenly spaced, all the same scale, with wide empty space between them: no piece touches another or the edge. Each piece is cut out of paper closely along its outline with a thin cream paper border, both arms and everything held whole; the bottom of each is one straight cut across the thighs. Between the pieces is nothing at all: no glow, no shadow, no loose paper. No words.
'''
if __name__ == '__main__':
    import collections
    c = collections.Counter(k for k, _ in WHO); print(len(WHO), {k: v for k, v in c.items() if v != 2})
    for s in range(6, len(WHO), 6):
        part = WHO[s:s + 6]; pathlib.Path(f'prompts/party-{s//6+1}.txt').write_text(HEAD.format(n=['', 'one', 'two', 'three', 'four', 'five', 'six'][len(part)], who='\n'.join(f'{i}. {w}' for i, (_, w) in enumerate(part, 1))))
    json.dump([k for k, _ in WHO], open('party.json', 'w'))
