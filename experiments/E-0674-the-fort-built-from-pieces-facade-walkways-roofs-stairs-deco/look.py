"""Haiku reads the assembled fort's screenshots: python3 look.py [shot ...]"""
import sys, glob, os; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0648-*')[0]); from ask import ask
C = Image.open(H + '/../../docs/img/concept-art/hold/tiers/fort-T1.jpg'); W = 'It was assembled by code from separate drawn pieces: rooms, posts, beams, braces, walkways, rails, roofs, stairs, corner posts, earth edges, decorations, banners, ivy, people. '
Q = {'fort': ([C], 'The first picture is a painted wooden fort, the target. The second is a game screenshot of a fort meant to look like it. ' + W + 'Compare them: list the 8 biggest ways the second looks worse or less like one building than the first, most visible first, each with WHERE in the picture (left/right %, top/bottom %). Be concrete and strict.'),
 'joins': ([], 'Close view of a wooden fort in a game, assembled by code from separate drawn pieces. Look only at the timber frame, the walkway floor, the low rail, the stairs and the ground. For each, answer: does it run on unbroken from one room to the next (yes/no, where it breaks); is anything floating or cut with a straight hard edge (where, left/right %, top/bottom %); do stairs start on one floor and end on the next. Then: how much do hung ornaments, banners and lanterns hide people or crowd the room, 1-5, and which one is worst. Short answers.')}
D = 'This is a game screenshot of a wooden fort in cross-section. ' + W + 'List every place where a piece looks wrongly placed: floating, cut off with a hard edge, overlapping badly, doubled, wrong size, gaps showing sky or earth between pieces, stairs that do not reach a floor, posts that stop short, a banner that hides a room. For each: WHERE (left/right %, top/bottom %), what, how bad (1-5). Say also what looks right. Be concrete.'
def one(n):
    im, q = Q.get(n, Q['joins']); s = Image.open(f'{H}/raw/shots/{n}.png')
    try: return n, ask([*im, s], q)
    except Exception as e: return n, repr(e)
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as x:
        for n, a in x.map(one, sys.argv[1:] or ['fort', 'three', 'edge', 'top', 'deep']): print('=====', n, '\n' + a)
