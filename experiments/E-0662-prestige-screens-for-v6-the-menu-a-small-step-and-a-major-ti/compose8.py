"""The AI painter's brief (FT-120), fourth try, in the designer's own words: the in-game cross-section attached, very much creative freedom, only the rough places of the rooms kept. Writes prompts/b*.txt, jobs8.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P = '''This is the in-game version, a cross-section, of the player's fort. I want you to paint a painting of it, with very much creative liberty, with the goal of making a beautiful painting. The only thing you should reflect is the rough locations of the rooms. Take creative liberties in the content of the rooms, the people, the building, the land, the light and everything else, to make it look as nice as possible.

Everyone in it is a grown adult, clothed. No letters or numbers, no signature, no picture frame. The painting fills the whole picture to every edge.'''
J = {'b8a': 's8', 'b8b': 's8', 'b8c': 's8', 'b3a': 's3', 'b9a': 's9'}
for k in J: open(f'prompts/{k}.txt', 'w').write(P)
open('jobs8.txt', 'w').write(''.join(f'{k} raw/pics/{r}.png\n' for k, r in J.items()))
# "and do give it an arsttyle": the same words and one line for the style, six styles on the tier 8 fort -> prompts/c*.txt, jobs9.txt
ST = {
 'c1': 'a grand romantic oil painting of the nineteenth century: glowing light, towering clouds, rich deep colours, fine glazes and thick bright touches of paint',
 'c2': 'a golden-age storybook illustration in ink and watercolour: fine lively ink lines, soft transparent washes, warm paper, countless charming details',
 'c3': 'lush painted background art of a classic Japanese animated fantasy film, in gouache: fresh greens, huge summer clouds, clear warm light, soft painted edges',
 'c4': 'an impressionist oil painting: broken dabs of pure colour, shimmering light, violet shadows, everything dissolved in atmosphere',
 'c5': 'a Japanese colour woodblock print of the early twentieth century: clean flowing lines, flat fields of delicate colour, soft graded sky, quiet evening mood',
 'c6': 'an Art Nouveau painting: sweeping ornamental lines, flowing trees and clouds, jewel colours and touches of gold leaf'}
for k, s in ST.items(): open(f'prompts/{k}.txt', 'w').write(P.replace(' Take creative liberties in the content', f' Its art style: {s}. Take creative liberties in the content'))
open('jobs9.txt', 'w').write(''.join(f'{k} raw/pics/s8.png\n' for k in ST))
