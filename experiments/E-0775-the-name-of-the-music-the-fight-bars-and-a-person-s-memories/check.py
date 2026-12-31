import sys; sys.path.insert(0,'../../tools'); from concurrent.futures import ThreadPoolExecutor
from art_vision import read_haiku
Q={'music':"This is a game screen with one small dark label holding a music note, a track title and an artist, ringed in gold, near the right end just above the row of character cards. Say: 1) the exact words on it; 2) does it cover any other text, number, button, card or room name; 3) is it easy to read. Short.",
'music-B':"This is a game screen with one small dark label holding a music note, a track title and an artist, ringed in gold, in the bottom right corner. Say: 1) the exact words; 2) does it cover any other text, number or icon of the goods list above it; 3) is it easy to read. Short.",
'fight':"A fight screen. Under each of the six health bars at the top of the figures there should be one thin gold bar. Say for each of the six from left to right: is the thin bar there, straight under the health bar, same width, not covering it? Then: is there a blue piece at the right end of the leftmost figure's health bar, and in the bar 42/48 at the bottom left, and does each sit inside the bar's height? Then: does the music label at the top left touch the two round icons above it? Short.",
'memories':"A character page: a picture at the left, paper at the right with tabs on top. Say: 1) the tabs from left to right, and whether any tab overlaps another or the Edit button; 2) does any card text run out of its card or get cut; 3) is any leftover text of another page visible behind the cards; 4) does each small picture show clearly what it is, or is any badly cropped (say which). Short."}
def go(k):
    try: return k, read_haiku([f'raw/look-{k}.png'],Q[k],'You check screenshots. Report only what you see.')
    except Exception as e: return k, repr(e)
with ThreadPoolExecutor(4) as x:
    for k,a in x.map(go,Q): print('==',k,'\n',a)
