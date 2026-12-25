"""Round 18 (the designer: "with this mock in mind ... ask concept art to figure how to make the transition good; the splotches are OPTIONAL if they have a better way"; "the paper has splotches all round, or some light tint on the back"): the whole screen repainted from our mock, six ideas for the join of picture and paper, for merc, thrall, captive. Writes prompts/tr-*.txt and jobs13.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
A = 'The attached picture is a working mock of a screen in a fantasy game: at the left a painted portrait, at the right a sheet of light paper with the facts about this person. Paint the finished, beautiful version of this same screen, 16:9 landscape. The layout, the portrait, the small figure, the speech bubble, all words, numbers and icons stay exactly as they are and where they are. The portrait stays whole and clear: nothing is painted over it, and it ends in a straight upright line, as now. All text on the paper stays easy to read.\n\nWhat you design is how the picture and the paper meet, and how the sheet of paper itself looks. '
K = {
'merc': ('m-silvan', 'This person is a free mercenary of the company, a hero: ', 'polished gold with crimson', 'loose painter\'s brush strokes'),
'thrall': ('n-tala', 'This person is a thrall, a bound worker: ', 'dark forged iron and chain', 'the marks of a whip'),
'captive': ('c-ruzga', 'This person is a captive, locked up and not yet decided on: ', 'weathered wood and rope', 'thrown drops of ink'),
}
I = {
'a': lambda m, s: f'Between the two stands a slim upright decorative border of {m}, from the top edge to the bottom edge. The splashes of paint in the mock are optional: keep them, change them or leave them out, whichever looks best.',
'b': lambda m, s: f'You are the art director: find the most beautiful way to join them, one that tells at first glance what kind of person this is, through {m}. The splashes of paint in the mock are only a placeholder; replace them if you have a better way.',
'c': lambda m, s: f'A slim upright border of {m} stands between them. The paper has {s} all round, along all four of its edges and corners, in the three colours of the mock\'s paint, and stays clean in the middle, where the facts are.',
'd': lambda m, s: f'A slim upright border of {m} stands between them. There are no splashes of paint. The paper carries a light tint of the person\'s own colours, strongest beside the border and fading softly to the right, with a very faint large pattern in it that suits this person.',
'e': lambda m, s: f'The whole sheet of paper lies in a narrow frame of {m}, thickest at the side that meets the picture, with a small ornament in each corner. The paper inside has a light, even tint of the person\'s main colour.',
'f': lambda m, s: f'The paper is a real sheet that lies on top of the picture\'s edge and throws a soft shadow on it; its upright edge is finely trimmed with {m}. Along that edge, on the paper only, {s} in the person\'s three colours fade out before the text.',
}
for i, f in I.items():
    for k, (img, who, m, s) in K.items(): open(f'prompts/tr-{i}-{k}.txt', 'w').write(A + who + f(m, s) + '\n\nEverything looks like one finished game screen by one hand: painted, rich, calm, not crowded.')
open('jobs13.txt', 'w').writelines(f'tr-{i}-{k} raw/look/{v[0]}.jpg\n' for i in I for k, v in K.items())
