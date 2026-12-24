"""Round 3 (D-1103 point 2238, "more VIBRANt not brighter"): the same three rooms in richer colour. D changes only the closing style and lighting lines; E also gives the room's own things stronger colours. A is round 1."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; S = json.load(open(H.parents[1]/'v5/src/unitart/illustration-style.json'))
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in rich, vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.'
LIGHT = 'Lighting: Layered light and shadow, clear rim lighting. Warm light plays against cool shadow, and the shadows are full of colour too: deep blue, violet and teal.'
THINGS = {
 'mine-T1': [('Veins of copper and iron ore shine in the rock walls, with a few small crystals among them.', 'Veins of bright orange copper and turquoise copper ore run through the blue-grey rock walls, with clusters of violet and sea-green crystals among them.'), ('water drips into a puddle.', 'water drips into a clear teal puddle.')],
 'warroom-T3': [('a painted landscape of mountains, rivers and forests', 'a painted landscape of blue rivers, emerald forests and golden plains'), ('Torn banners in plain dyes hang high', 'Torn banners dyed crimson, royal blue and marigold hang high'), ('a wide window seat under', 'a wide window seat with teal cushions under'), ('a large worn rug', 'a large worn rug patterned in ruby red and deep blue')],
 'pillory-T3': [('a line of heavy wooden pillories,', 'a line of heavy wooden pillories painted a worn brick red,'), ('High windows with upright bars throw long bands of daylight', 'High windows with upright bars show a clear blue sky and throw long golden bands of daylight'), ('Clubs hang in a rack on the right wall,', 'Long crimson banners hang between the windows, clubs hang in a rack on the right wall,'), ('wide worn flagstone', 'wide worn flagstone in warm sand and slate blue')]}
for r, sw in THINGS.items():
    t = (H/f'prompts/{r}.txt').read_text(); assert t.count(S['lighting']) == 1 and t.count(S['rendering']) == 1
    d = t.replace(S['lighting'], LIGHT).replace(S['rendering'], STYLE); (H/f'prompts/{r}-D.txt').write_text(d)
    for a, b in sw: assert d.count(a) == 1, a; d = d.replace(a, b)
    (H/f'prompts/{r}-E.txt').write_text(d)
