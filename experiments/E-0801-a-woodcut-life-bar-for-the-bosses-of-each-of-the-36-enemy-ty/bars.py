"""bars.py: the 36 life bars for bosses, one for each enemy type (D-1103 point 4481): BARS = {key: (way, what it is, the letters' tone, background)}. way a = something grips the bar's two ends, b = a banner or cloth. bars.py -> prompts/<key>.txt, TABLE.md and the style sheet raw/pics/style.png"""
import glob, os; from PIL import Image
G, M = 'green, pure #00FF00', 'magenta, pure #FF00FF'; C, K = 'cream', 'dark'
BARS = {
 'bandits': ('a', 'Two daggers are stuck through the ends of a rough plank. A black eye mask hangs on one dagger, a fat purse on the other. The name stands on a strip of stolen red cloth.', C, G),
 'beasts': ('a', 'Two great bear heads, brown and furious, bite into the ends of a broken tree trunk. The name stands on a torn hide with claw marks at its ends.', C, G),
 'celestials': ('a', 'Two broad white wings with gold edges hold a bar of white marble from both sides. A gold halo with rays stands over the middle. The name stands on a white and gold scroll.', K, M),
 'constructs': ('a', 'Two big brass cogwheels clamp an iron bar with bolts and pipes, a little steam at the corners. The name stands on a riveted copper plate.', K, G),
 'cultists': ('a', 'Two hooded figures in dark red robes, without faces, hold the bar between them like a coffin. Black candles drip wax over its edge. The name stands on a black cloth with red wax seals.', C, G),
 'demons': ('a', 'Two roaring demon heads with great ram horns bite into a bar of cracked, glowing coal. Flames lick from both ends. The name stands on a scorched strip of dark red skin.', C, G),
 'devils': ('b', 'A long contract of old parchment with burnt edges hangs from a black iron pitchfork. A red devil hand with long nails holds it at each end, a red wax seal hangs below. The name stands on the contract.', K, G),
 'dragons': ('a', 'Two dragon heads with open jaws, deep red with gold horns, grip the bar from both ends, a small flame in each throat. Gold coins lie along its lower edge. The name stands on a strip of dragon scales.', C, G),
 'eldritch': ('a', 'Thick purple tentacles with suckers wind round both ends of a bar of wet black stone. Yellow eyes of different sizes look out between them. The name stands on a strip of torn violet skin.', C, G),
 'ensorcelled-thralls': ('a', 'Two elegant hands in long black gloves hold the bar like a puppet by threads of violet light. An open steel collar hangs at each end. The name stands on a ribbon of purple velvet.', C, G),
 'fae': ('a', 'Two great butterfly wings in blue and pink spread from the ends of a bar of twisted silver twigs. Small toadstools and glowing flowers sit at the corners. The name stands on a pale silk ribbon.', K, G),
 'gargoyles': ('a', 'Two crouching winged stone gargoyles sit at the ends and hold the bar in their claws. The bar is a carved ledge of grey church stone with a little moss. The name stands on a stone scroll.', K, M),
 'ghosts': ('b', 'A torn shroud floats level, its middle nearly white, its ends blue-grey and running out into mist. At each end a sad, hollow ghost face looks out of it with thin hands holding the cloth. The name stands on the shroud.', K, M),
 'golems': ('a', 'Two huge fists of brown clay with glowing blue runes hold the bar from both ends. The bar is rough stone with iron bands. The name stands on a clay tablet.', C, G),
 'greenskins': ('b', 'A dirty yellow banner, patched and crooked at its edges, hangs on a spear of scrap iron. A grinning green goblin head with big ears looks over each end. The name stands on the cloth.', K, M),
 'inquisitors': ('a', 'Two burning torches in iron holders stand at the ends of a heavy bar of white and gold wood. An iron sun with sharp rays is nailed over the middle. The name stands on a strip of white cloth with a red border.', K, G),
 'insects': ('a', 'Two giant black and amber beetle heads with great pincers clamp the bar from both ends. Spider webs hang in the corners. The name stands on a strip of yellow honeycomb wax.', K, G),
 'mermen': ('a', 'Two golden tridents cross behind the ends of a bar of blue-green coral. A crab sits at one end and a big shell at the other, a carved wave runs below. The name stands on a strip of fish scales.', C, M),
 'plants': ('a', 'Two big flowers with toothed red mouths on thorny stems bite into the ends of a living branch. Vines and leaves wind along its edge. The name stands on one long dark green leaf.', C, M),
 'skeletons': ('a', 'Two human skulls with rusty old helmets bite into the ends of a bar made of long bones tied with cord. Two bony hands hold it from below. The name stands on a strip of rotten grey cloth.', K, G),
 'slavers': ('a', 'Two heavy iron shackles lock the ends of a bar of black iron. Thick chains hang from them and a coiled whip lies at one end. The name stands on a strip of brown leather with nails.', C, G),
 'slimes': ('a', 'Two fat, shiny slimes, one bright green and one blue, with happy faces, swallow the ends of the bar. Slime drips from its lower edge. The name stands on a strip of clear pink jelly.', K, M),
 'soldiers': ('b', 'A clean dark blue army banner with a white border hangs from a level halberd. Crossed muskets and a drum stand at each end. The name stands on the cloth.', C, G),
 'spirits': ('a', 'Two carved wooden totem heads, a stag and an owl, painted in turquoise and white, hold the bar in their mouths. Small lights and green leaves float at the corners. The name stands on a strip of pale birch bark.', K, M),
 'tribesmen': ('a', 'Two painted war masks of wood with bright feathers hang at the ends of a long stone-tipped spear that carries the bar. Teeth and beads hang on cords below. The name stands on a strip of tan hide.', K, M),
 'vampires': ('a', 'Two big black bats with red eyes hold the bar with their feet, wings spread. The bar is polished dark wood with silver, like the lid of a coffin; red roses lie at its ends. The name stands on a ribbon of blood-red velvet.', C, G),
 'zombies': ('a', 'Two rotten green-grey hands break out of the earth at both ends and hold on to an old coffin board. Worms, nails and a little grave soil hang from it. The name stands on a dirty strip of bandage.', K, M),
 'catfolk-bazaar': ('b', 'A market awning of orange and cream silk with a scalloped lower edge hangs on a brass rod. A sitting golden cat statue stands at each end, little bells and coins hang below. The name stands on the silk.', K, G),
 'dragon-throne': ('a', 'Two golden dragon heads, calm and proud, with closed mouths hold heavy gold rings in which the bar lies. The bar is black lacquer with gold scales. The name stands on a plate of hammered gold.', K, G),
 'eastern-empire': ('b', 'A red silk banner with a thin gold border hangs from a black lacquer rod with curved gold ends. A paper lantern hangs at each end beside a branch of white plum blossom. The name stands on the silk.', C, G),
 'elven-woods': ('a', 'Two silver stags with leafy antlers stand at the ends and carry the bar on their antlers. The bar is pale living wood with young leaves. The name stands on a strip of leaf-green cloth.', C, M),
 'northern-jarldom': ('a', "Two carved dragon heads from a longship, dark oak with knotwork, look outward at the ends of the bar. Round painted shields hang beside them, a strip of white fur lies on top. The name stands on a weathered oak board with a border of carved knots.", C, G),
 'orc-horde': ('a', 'Two great curved tusks clamp a bar of black iron with spikes. Red war paint is smeared over the iron, a horned beast skull sits at one end and a war drum at the other. The name stands on a raw hide stretched with cord.', K, G),
 'southern-isles': ('b', 'A turquoise sail with a white border hangs from a level ship spar with ropes. Two crossed cutlasses stand at one end, a golden sun mask at the other. The name stands on the sail.', K, M),
 'western-kingdom': ('b', 'A deep blue royal banner with gold fringe hangs from a golden lance. A golden lion stands upright at each end and holds the lance. The name stands on the cloth.', C, G),
 'wolfkin-tribes': ('a', 'Two snarling grey wolf heads bite into the ends of a long bone wrapped with leather. Feathers, blue beads and claws hang below. The name stands on a strip of brown leather with a fur edge.', C, G)}
TEXT = '''Attached picture 1 shows two life bars of bosses from a fantasy game, the style and the build that are wanted: one proud piece with a strip for the boss's NAME on top and the long LIFE BAR under it. Attached picture 2 shows title plates of the same game: colour woodcuts, cut out of paper. Draw a NEW piece of this kind, for the bosses of one kind of enemy, in the hand of picture 2: a late Gothic colour woodcut with bold carved black lines, hatching cut in wood, a few flat matte inks, no gloss, no soft shading, a lively outline with a thin cream paper rim.

%s

How it is built, seen straight from the front, lying level, the same at left and right in weight, about five and a half times as wide as it is high with everything on it:
- On top in the middle the strip for the name: half as wide as the whole piece, one calm even tone without any pattern, EMPTY, so that large %s letters can stand on it.
- Close under it the life bar: a long, straight, level slot with square ends, seven tenths as wide as the whole piece and a fifth as high as the whole piece. The slot is EMPTY: one flat even near-black from end to end, nothing lies over it, no shine, no pattern. A thin frame runs round it.
- The figures and ornaments sit only at the two ends and along the outer edge; nobody is under or over the slot and the strip.

No letters, no numbers, no signs, no red filling in the bar. Only this one piece, whole, with an empty margin on every side. The background is one flat, even %s, with no shadow on it and none of this colour in the piece.
'''
if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    for k, (way, what, ink, ground) in BARS.items(): open(f'prompts/{k}.txt', 'w').write(TEXT % (what, 'cream' if ink == C else 'dark', ground))
    open('TABLE.md', 'w').write('# The life bars of the 36 enemy types\n\nA: something grips the ends of the bar. B: a banner. *(The sentences are Claude\'s.)*\n\n| Enemy | Way | The piece |\n|---|---|---|\n' + ''.join(f'| {k} | {v[0].upper()} | {v[1]} |\n' for k, v in BARS.items()))
    E = glob.glob('../E-0791*/raw/pics/')[0]; s = Image.new('RGB', (1600, 1000), '#555'); y = 10
    for k in 'ab':
        q = Image.open(f'{E}boss-bar-{k}.png').convert('RGB'); W, H = q.size; q = q.crop((int(W * .2), int(H * .1), int(W * .8), int(H * .325))); q = q.resize((1560, round(q.height * 1560 / q.width)), Image.LANCZOS); s.paste(q, (20, y)); y += q.height + 20
    s.crop((0, 0, 1600, min(1000, y))).save('raw/pics/style.png'); Image.open(E + 'boss-plates.png').save('raw/pics/plates.png'); print(len(BARS), 'bars', {w: sum(v[0] == w for v in BARS.values()) for w in 'ab'})
