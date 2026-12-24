# E-0650 round 20 (pt 2270): four ideas for a second way a recruit waits, beside the cloak; Melee, Magic, Cooking, Wolfkin each. Writes prompts/c20-*.txt, jobs20.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
HEAD = "The attached picture shows one game sprite, a stranger wholly hidden in a cloak. It is the sample for the drawing style, the finish, the size and the mystery only; no cloak is wanted here. Draw four other hidden strangers side by side, evenly spaced, 16:9 landscape, equally tall and equally broad, each a person of the same sturdy build as in the sample. "
END = """
Nothing of the person shows: no face, hair, skin, hand or foot, and nothing tells a man from a woman. It is simple, calm, worn and believable, with one clear sign of the trade or people and no clutter. One narrow band on each is one flat vivid blue #0050FF, and no other blue so bright is anywhere. Each is whole, apart from the others, with free magenta on all sides. Solid near-black outlines, thickest round the outer silhouette, simple cel shading, opaque shapes. No shadow on the ground, no letters.
Background: solid uniform vivid magenta #FF00FF edge to edge behind everything. No magenta on any thing.
"""
I = {
 'umbrella': ("Each sits on the ground behind a big open travelling umbrella that rests with its rim on the ground and its round top turned to us, so that it covers the whole person like a shield; only the umbrella is seen, as high as a person sitting upright, its shaft's tip in the middle.",
   ["a fighter: thick brown leather patched with rivets, iron ribs, a sword cut mended with stitches", "a mage: deep plum velvet with dull silver stars and moons", "a cook: cream linen with a striped edge like a kitchen towel, a few flour marks", "a wolf person: shaggy grey pelts, a claw torn edge"]),
 'banner': ("Each stands behind a tall banner of their own, hung from a crossbar on a pole that is planted before them; the heavy cloth hangs from above the head down to the ground and hides the whole person, whose standing form only presses softly through the cloth.",
   ["a fighter: scarred brown leather with a plain stitched sword", "a mage: deep plum velvet with a dull silver moon", "a cook: cream linen with a plain stitched cooking pot", "a wolf person: grey pelts with a plain stitched wolf's paw"]),
 'swirl': ("Each stands within a dense whirl that turns round the whole person from the ground to above the head, thick and opaque like a spinning column, broad in the middle, in which only a dark, unclear standing form is guessed.",
   ["a fighter: whirling dust and sparks struck from steel", "a mage: violet mist with small dull stars", "a cook: white steam and flour with a few herbs", "a wolf person: grey winter wind with tufts of fur and dry leaves"]),
 'pack': ("Each has just arrived and stands with the back turned to us under an enormous traveller's pack, as broad as a door and reaching from above the head down to the heels, so that only the pack is seen and the person carrying it is hidden before it.",
   ["a fighter: brown leather, buckled, a sheathed longsword strapped upright on it", "a mage: plum cloth, a rolled star chart and a staff strapped upright on it", "a cook: cream sacking, one big black iron pan hanging on it", "a wolf person: grey pelts rolled and tied with hide straps, a string of fangs"]),
}
for k, (t, L) in I.items(): open(f'{H}/prompts/c20-{k}.txt', 'w').write(HEAD + t + '\n' + '\n'.join(f'{i}. For {x}.' for i, x in enumerate(L, 1)) + END)
open(H + '/jobs20.txt', 'w').write(''.join(f'c20-{k} raw/refs/cloak.png\n' for k in I))
