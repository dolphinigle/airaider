"""Haiku looks at the cut strips, without their names: what does each show, is one thin or alike, does a join show (docs/design/wood-carvings.md)."""
import sys; sys.path.insert(0, '../../../tools'); import art_vision as V; from concurrent.futures import ThreadPoolExecutor
S = 'You check carved ornament strips for a game. Report only what you see.'
Q = [('small', 'Upright ornament strips side by side, at the small size they show in the game. For each from left to right: which things do you recognise in it, at once? Which are hard to recognise? Which strip is thinner or emptier than its neighbours, and which two look alike?'), ('seam', 'Each upright strip here is a join of two pieces at half height. For each from left to right: do you see a break, a jump or a blur at the join? Name the strips where a player would notice it.')]
f = lambda j: (j[0], j[1], V.read_haiku([f'raw/look/{j[1]}-{j[0]}.png'], j[2], S))
with ThreadPoolExecutor(4) as ex:
    for n, k, r in ex.map(f, [(n, k, q) for n in sys.argv[1:] for k, q in Q]): print(f'## sheet {n} {k}\n{r}\n')
