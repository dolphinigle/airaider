"""Haiku on the two room shapes: python3 shapecheck.py  (after shots3.mjs)"""
import look as L
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
S = lambda n: Image.open(f'{L.H}/raw/shots3/{n}.png')
F = 'A wooden fort in a game, in cross-section, put together from separate drawn pieces. List only real faults in how the pieces join: a gap between a post and a beam or roof, a stair that stops short of the upper walkway or pokes through it, stretched or smeared wood, a room that shows past its frame, floating signs, lamps, banners or stakes, people off the floor. Where (left/right %, top/bottom %). If a join is sound, do not list it. Short.'
V = 'The same game fort with two room shapes: first 6:3, second 9:5 (rooms as wide, but taller). Which looks better, and why? Judge: room for the people, how big the people read, how the whole fort looks. Name the better one, then one weakness of each. Short.'
J = [(n, [S('800-'+n)], F) for n in ('ends', 'top', 'deep', 'three')] + [(f'{v} 6:3 against 9:5', [S('720-'+v), S('800-'+v)], V) for v in ('fort', 'three')] + [('three, order swapped (first is 9:5)', [S('800-three'), S('720-three')], V.replace('first 6:3, second 9:5 (rooms as wide, but taller)', 'first 9:5 (rooms as wide, but taller), second 6:3'))]
if __name__ == '__main__':
    with ThreadPoolExecutor(7) as x:
        for n, a in x.map(lambda j: (j[0], L.ask(j[1], j[2])), J): print('=====', n, '\n' + a)
