# Demo of looks (D-1103, the designer: "one with cloak one with more creative thing, e.g., warriors can use heavy nondescript armor with hood"): five trades, each accepted cloak at the left as the ruler, then the same four styles A to D. Writes prompts/look-*.txt and jobs.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
W = {
 'melee': ('a fighter',
  "heavy, plain, nondescript armour from the shoulders to the ground: big rounded shoulder plates, a broad breastplate, thick plated gauntlets, a long skirt of a few wide overlapping plates over iron boots, all of dull dark steel, scuffed, with no ornament; a deep hood of coarse grey-brown cloth is drawn over the closed helmet",
  "a long, thick, quilted arming coat of faded rust-red cloth that reaches the ground, wide sleeves folded into each other; under the plain hood a smooth, blank mask of blackened iron with two narrow dark eye slits and no nose or mouth",
  "wound from head to ground in one huge, old, torn war banner of faded dark green, thrown twice round the body like a blanket and over the head as a hood, held by one broad leather strap",
  "a great mantle of overlapping black crow feathers, layered from the shoulders to the ground, over a glimpse of dull iron at the collar, the feathered hood deep and round"),
 'magic': ('a mage',
  "a heavy, stiff ritual robe that stands like a bell from the shoulders to the ground, built of a few broad layered panels of thick dark-violet felt edged with dull silver, wide sleeves joined in front so that no hand shows, a tall stiff standing collar round the deep hood",
  "a plain long robe of slate-grey wool, sleeves folded into each other; under the hood a smooth, blank mask of pale porcelain with two narrow dark eye slits, no nose or mouth, one thin crescent line on the brow",
  "wound from head to ground in long broad strips of old ivory cloth with a plain dull-gold border, layer over layer, the strips forming the hood too, a few loose ends hanging",
  "a mantle whose cloth is the night sky itself: deep indigo with small pale stars and one faint band of the milky way painted across its big folds, the hood just as starry round the black opening"),
 'cooking': ('a cook',
  "the heavy working gear of a great kitchen's fire hearth: a thick quilted coat of cream cloth and over it a massive scorched brown leather apron from the chest to the ground, broad leather shoulder pieces, big thick leather oven gloves, a deep hood of the same quilted cloth",
  "a plain long smock coat of flour-dusted brown linen, sleeves folded into each other; under the hood a smooth, blank mask of pale carved wood with two narrow dark eye slits, no nose or mouth, like one worn at a harvest feast",
  "wound from head to ground in two or three big, thick, homely blankets of ochre, cream and brown check, one over the head as a hood, held by a rope belt",
  "a mantle of ripe golden wheat, thick rows of ears and straw layered from the shoulders to the ground, the hood of woven straw, deep and round"),
 'wolfkin': ('a wolf person',
  "heavy, plain tribal armour from the shoulders to the ground: broad overlapping plates of thick dark hide laced with thongs, big shoulder pieces of pale bone, thick hide gauntlets, a long skirt of hide plates, a deep hood of rough grey fur with two wolf-ear shapes",
  "a long coat of brown fur, arms folded inside; under a fur hood with two wolf-ear shapes a smooth, plain mask of dark carved wood, shaped as a simple wolf's muzzle with two narrow dark eye slits and no teeth",
  "wound from head to ground in thick woven tribal blankets of dull red and grey with a few broad plain stripes, one over the head as a hood that two wolf-ear shapes push up, held by a hide belt",
  "a mantle of winter itself: long white and silver-blue fur heavy with frost and small icicles, a few bare birch twigs caught at the shoulders, the hood with two frosted wolf-ear shapes"),
 'negotiation': ('a travelling merchant and negotiator',
  "a merchant's massive winter travelling coat, as broad as armour, of thick wine-red cloth padded in a few big panels, brass clasps down the front, a huge brown fur collar and thick fur cuffs that swallow the hands, a deep fur-edged hood",
  "a plain long coat of dark green velvet, sleeves folded into each other; under the hood a smooth, blank mask of dull brass with two narrow dark eye slits, no nose or mouth",
  "wound from head to ground in rich foreign carpets and silks, two or three big patterned pieces of deep red, sand and teal, one over the head as a hood, held by a tasselled cord",
  "a mantle of long dull green and bronze peacock feathers, layered from the shoulders to the ground, the hood of small dark feathers, deep and round"),
}
REF = {k: k for k in W}; REF['negotiation'] = 'stranger'
for k, (who, *l) in W.items():
    first = "one hidden stranger in a plain cloak" if k == 'negotiation' else f"one hidden stranger, {who}, in a cloak"
    open(f'{H}/prompts/look-{k}.txt', 'w').write(f"""The attached picture shows {first}, standing at the left of a wide empty sheet, as a game sprite. Give the same sheet back, 16:9 landscape, with that figure unchanged in its place and size, and in the empty space to its right four more hidden strangers, each {who}, standing side by side, evenly spaced, in the same drawing style and at the same scale: every crown at the same height as the first one's, the same broad and sturdy build, the head under the hood exactly as large. They belong in one game with the first one, so they are drawn just as simply as it is: a few big, calm shapes, plain surfaces, muted natural colours, no more small detail than it has. Each is hidden in another way than by a cloak:
Second from the left: {l[0]}.
Third: {l[1]}.
Fourth: {l[2]}.
Fifth, at the right: {l[3]}.
All are real, worn, serious and a little mysterious, never a costume or a joke. Nothing of the wearer shows: no face, eyes, hair, skin or bare hand, and nothing tells a man from a woman; no moulded chest. Where no mask is named, the opening of the hood is dark and empty as on the first one. Nobody carries anything.

Along each one's lowest edge runs a plain narrow band of one flat vivid blue #0050FF, as on the first one, and no other blue so bright is anywhere. Each is whole, apart from the others, with free magenta on all sides; the lowest points are on one line. Solid near-black outlines, thickest round the outer silhouette, simple cel shading, opaque shapes. No effects, no glow, no shadow on the ground, no letters.
Background: solid uniform vivid magenta #FF00FF edge to edge behind everything. No magenta on any thing.
""")
open(H + '/jobs.txt', 'w').write(''.join(f'look-{k} raw/refs/{REF[k]}.png\n' for k in W))
