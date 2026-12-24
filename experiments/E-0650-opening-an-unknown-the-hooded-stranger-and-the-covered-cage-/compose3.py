# E-0650 round 3 (pt 2228): four samples of the cover list, each in its four star versions, for recruits (r) and captives (c). Writes prompts/c3-*.txt and jobs3.txt
import os, json
H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(H + '/covers.json')); print(len(L)); assert len(L) == 31
TIER = {'Cooking': {
 'r': ["a plain patched linen tablecloth to the floor under a dented tin dish cover; green stitched hem", "a clean blue checked tablecloth under a polished copper dish cover, wooden spoons tied to it; blue hem", "a fine embroidered tablecloth under a silver dish cover with a carved handle, steam curling out; purple hem and tassels", "a royal banquet cloth stiff with gold thread under a towering domed gold dish cover like a crown, candles and sugar roses round its rim, golden steam; amber gold hem"],
 'c': ["a big sooty iron stew pot on small wooden wheels, its lid tied down with string; a green rag round the handle", "a tall copper cauldron on wheels with a clamped lid, ladles hung round it; an enamelled blue band", "a tall engraved silver tureen on wheels, chained shut, steam at the lid; an enamelled purple band", "a towering golden banquet tureen on lion feet with wheels, its lid shaped like a roast swan, chained shut, golden steam; an enamelled amber gold band"]},
 'Magic': {
 'r': ["a faded robe with a few stitched stars and a huge floppy pointed hat sunk down to the chest; green hem", "a night blue robe with silver star signs and a huge stiff pointed hat sunk down to the chest; bright blue glowing hem", "a dark velvet robe on which constellations glow, a huge pointed hat ringed by small floating stones; purple glowing hem", "a robe like a piece of night sky with moving stars, a giant pointed hat ringed by an orbit of small planets and floating candles; amber gold glowing hem"],
 'c': ["a tall upright box of cloudy grey glass in a wooden frame, tied with a rope with one glowing green charm", "a tall upright coffin of milky blue crystal in an iron frame, two chains with glowing blue runes", "a tall upright coffin of dark amethyst crystal, milky and opaque, silver frame, runed chains floating round it, purple glow", "a towering upright crystal coffin, milky and opaque, in a golden frame of stars and moons, floating a hand above the floor, rings of amber gold runes turning round it"]},
 'Wolfkin': {
 'r': ["a rough grey wool cloak whose hood stands up in two sharp ear peaks, a bone toggle; green hem", "a thick dark grey cloak with a fur collar, the hood in two sharp ear peaks, an iron moon clasp; blue hem", "a long silver fur cloak, the hood in two tall sharp ear peaks, a carved moonstone clasp, fine silver chains; purple hem", "a majestic white wolf fur cloak, the hood in two tall sharp ear peaks capped in gold, a great glowing full moon disc as its clasp, mist round the hem; amber gold hem"],
 'c': ["a small den of rough logs with claw marks, a hide over the entrance; a green cord", "a den of thick dark logs bound in iron, claw marks, a moon lantern on top; a blue painted band", "a den of black carved logs with silver bands and a crescent moon crest, furs over the entrance; a purple painted band", "a great den of black stone and silver, two carved wolves guarding the shut door, a glowing full moon on top, mist at its foot; an amber gold band"]},
 'Eastern human': {
 'r': ["a plain hemp over-robe and a wide straw hat with a long rough cotton veil hanging all round to the knees; green hem", "a printed cotton over-robe with a wave pattern and a wide black lacquered hat with a long opaque white veil all round; blue hem", "a silk over-robe with embroidered cranes and a wide red lacquered hat with a long opaque silk veil all round, silk cords; purple hem", "a magnificent many layered court robe with a golden phoenix and a wide gold lacquered hat with a long opaque shimmering veil and hanging gold ornaments; amber gold hem"],
 'c': ["a plain bamboo travelling palanquin with its straw blinds down; a green cord", "a black lacquered palanquin with paper screens shut and iron corners; blue tassels", "a red and black lacquered palanquin with painted cranes, a curved roof, screens sealed; purple tassels", "a towering golden palanquin with a phoenix on its curved roof, carved dragons on its posts, screens sealed, lanterns at its corners; amber gold tassels"]}}
SPR = "They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, in the finish of the first figure of the attached picture."
J = []
for n, d in TIER.items():
    for k, v in d.items():
        what = 'A traveller hidden under a disguise' if k == 'r' else 'A transport with a captive hidden inside'
        hid = 'The traveller is wholly hidden: under the hat, hood or cover is only fabric or flat black shadow, no face, hair, hand or foot, and nobody can tell a man from a woman or a strong person from a slight one.' if k == 'r' else 'It is shut on all sides and tall enough for a grown person to stand in; nothing shows of who is inside.'
        t = f"""Concept art for a desktop fantasy game, 16:9 landscape: one idea in four versions, from humble to legendary, standing side by side, evenly spaced, each whole and apart from the others, on a plain floor. {SPR}

{what}. {hid} All four share the same idea and nearly the same silhouette, seen from the same side, and from left to right they grow a little taller and much richer, so that one sees at a glance that the last is the rarest.
1. {v[0]}.
2. {v[1]}.
3. {v[2]}.
4. {v[3]}.

No letter, number, icon or panel anywhere.
Background: a calm dark warm grey wall and floor, softly lit, opaque, painted to every edge.
"""
        i = f"c3-{n.split()[0].lower()}-{k}"; open(f'{H}/prompts/{i}.txt', 'w').write(t); J.append(f"{i} raw/pics/{'c1-stranger' if k == 'r' else 'c1-cage'}.png")
open(f'{H}/jobs3.txt', 'w').write('\n'.join(J) + '\n'); print(len(J))
