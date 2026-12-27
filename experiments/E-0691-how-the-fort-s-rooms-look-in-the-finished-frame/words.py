"""The prompts: six rooms painted into the finished frame, in one of several styles.  python3 words.py -> prompts/<style>-t<tier>-<l|r>.txt
Rooms, names and concepts are E-0648's own (rooms.txt); the attached picture is raw/plan/t<tier>-<l|r>.png (scaf.mjs)."""
import re, glob, os; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]
FORT = {'l': ['Kitchen', 'Mage Tower', 'Smithy', 'Gate', 'Brewery', 'Torture Chamber'], 'r': ['Library', 'Shrine', 'Tavern', 'Farm', 'Bathhouse', 'Warehouse']}   # top left, top right, middle left ...
WHERE = ['Top left', 'Top right', 'Middle left', 'Middle right', 'Bottom left', 'Bottom right']
FRAME = {1: 'honey-coloured logs', 4: 'white brick'}; PLACE = {1: "a mercenary company's first home, humble, handmade and cosy", 4: "a mercenary company's rich and luxurious castle"}
STYLES = {   # name on the page, the medium (said first), its marks (said last)
 'sprite': ('Like the roofs', 'in the same drawing style as the fort itself', 'Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Richly detailed. Vibrant colors.'),
 'bold': ('Big and bold', 'as big, bold cartoon shapes', 'A few oversized, chunky things in each room, about five, with very thick clean outlines, large flat areas of strong colour and one hard shadow tone. The walls behind them are plain, flat colour.'),
 'backdrop': ('Painted anime backdrop', 'as the painted background of a Japanese animated film', 'Soft opaque poster-paint brushwork with no outlines at all. Crisp edges on the nearest things, softer and paler ones farther back. Warm pools of light and cool coloured shadows.'),
 'chunky': ('Hand-painted fantasy', 'as a hand-painted fantasy game world', 'Thick, warped, exaggerated shapes with no drawn outlines. Broad visible brush strokes, bright painted edges, strong warm light against cool blue shadows.'),
 'ink': ('Comic ink', 'as a graphic novel in black ink', 'About a third of every room is solid flat black: big shadow shapes with nothing drawn in them. Brush lines swell from thin to very thick. Between them lie flat vivid colours with no gradients.'),
 'gouache': ('Picture book', 'as a gouache picture book', 'Simple rounded shapes with no outlines, chalky matte brush strokes on paper, five or six clear colours a room, and large calm areas of light and shadow.'),
 'woodcut': ('Colour woodcut', 'as a hand-printed colour woodcut', 'Bold carved black lines that swell and thin, shadows cut as rows of short parallel strokes, and only four or five flat matte inks a room, with paper grain showing through.'),
 'paper': ('Paper theatre', 'as a paper theatre, everything cut from sheets of coloured card', 'Flat simple shapes with clean scissor-cut edges, no outlines and no gradients. The sheets stand in layers one behind another, and each throws a soft shadow on the next.')}
def room(b, t, under):
    L = open(X + '/rooms.txt').read().split('\n= '); q = next(x for x in L if x.startswith(b + ' |')); m = re.search(rf'^- {t} \| {"underground" if under else "above"} \| (.+)\nspace: .*\nconcept: (.+)\nmood: .*\nprops: (.+)', q, re.M); return m[1], m[2], m[3]
def text(s, t, h):
    R = []
    for w, b, i in zip(WHERE, FORT[h], range(6)): n, c, p = room(b, t, i > 3); R.append(f'- {w}, {n}: {c} Also {p}.')
    return f"""A fantasy game's fort seen from the front, cut open like a doll's house: {PLACE[t]}. Landscape, 1536 × 1028 pixels.

The attached picture is the finished fort with its six rooms still blank, flat grey. Paint each room's inside {STYLES[s][1]}, filling its grey box right up to the walls, the floor and the top. Keep the fort around them exactly as it is, every edge in its place.

{chr(10).join(R)}

Each room is a space with depth, seen straight on, its floor running level to the very front. Its walls run up out of sight, with no ceiling. The bottom two are underground. The rooms are empty of people; a grown person would stand two thirds as tall as the room.

The back wall of each room is painted, stained or lit in a strong colour of its own, such as slate blue, moss green, wine red, teal or violet, no two alike, so that every room stands apart from the {FRAME[t]} around it. All are clearly lit. Each is known at a glance even when the picture is tiny, and has more to find close up.

{'Style of the rooms:' if s == 'sprite' else 'The fort and the rooms are drawn differently on purpose. Style of the rooms:'} {STYLES[s][2]}

No people. No text, letters or numbers anywhere.
"""
if __name__ == '__main__':
    os.makedirs(H + '/prompts', exist_ok=True)
    for s in STYLES:
        for t in (1, 4):
            for h in 'lr': open(f'{H}/prompts/{s}-t{t}-{h}.txt', 'w').write(text(s, t, h))
    print(text('sprite', 1, 'l'))
