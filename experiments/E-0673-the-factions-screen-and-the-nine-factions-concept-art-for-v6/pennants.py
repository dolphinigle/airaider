"""The nine's column as pennants (col-a, liked: "design (1) is great"), blank, for the working screen -> prompts/pen-closed.txt, pen-open.txt; run-pennants.sh. Code puts the digits on"""
C = 'slate blue, deep navy, brick red, amber, earth brown, plum purple, leaf green, charcoal black, dark moss green'
S = 'in exactly the hand, inks, cloth, wood and shapes of the attached first picture: colour woodcut, bold carved dark lines, a few flat matte inks. No glow, no gloss, no bevel, no shadow.'
open('prompts/pen-closed.txt', 'w').write(f"""The left column of the attached first picture, drawn again alone and larger, 2:3 portrait, {S}

One slim upright dark wooden post stands straight from the top edge to the bottom edge of the picture, a little left of the middle. From it hang nine small cloth pennants to the right, one under another, all of the same size and shape, with even gaps, filling the whole height. Their colours from top to bottom: {C}. On each its people's mark in cream, large and clear: take the nine marks from the attached second picture, in its order, row by row from the top left.

Each pennant has a round cream paper seal overlapping its upper right corner and a small cream paper tag overlapping its lower right corner, exactly as in the first picture. The seals and the tags are BLANK: no digits, no arrows, nothing on them.

No words, no letters, no digits anywhere. Background: pure white, opaque.""")
open('prompts/pen-open.txt', 'w').write(f"""Nine long cloth pennants, one under another with even gaps of white between them, 2:3 portrait, {S}

They are the opened pennant at the upper right of the first picture, drawn nine times, once for each people: all of the same size and shape, each running from near the left edge to near the right edge, seven times as wide as it is high, level and straight. At the left end of each a short piece of the dark wooden post it hangs from; its right end is cut like the opened pennant's in the first picture. Their cloth from top to bottom: {C}. Near the left end of each stands its people's mark in cream, as high as the cloth allows: take the nine marks from the attached second picture, in its order, row by row from the top left. The rest of each cloth is plain and empty: flat, even colour, nothing on it, no seal, no tag, no gauge.

No words, no letters, no digits anywhere. Background: pure white, opaque.""")
