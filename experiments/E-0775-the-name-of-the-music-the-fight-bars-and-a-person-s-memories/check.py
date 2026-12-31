import sys; sys.path.insert(0,'../../tools'); from concurrent.futures import ThreadPoolExecutor
from art_vision import read_haiku
Q={'music':"A game screen. Just above the right end of the upper row of character cards there is a small line: a music note, a track title and an artist, white with a black edge. Say: 1) the exact words; 2) does it touch or cover the cards, a room or a button; 3) are the letters clean and easy to read, or is the black edge too thick. Short.",
'memories':"A character page; at the right eight cards on paper. Say for each card its rarity word and whether that word is readable and coloured; whether any card text is cut or runs out; whether the tabs overlap. Short.",
'table':"A dark page with a table of three columns. Say: 1) is any text cut, overlapping or hard to read; 2) are the group headings clearly different from the rows; 3) how many rows (without headings). Short."}
def go(k):
    try: return k, read_haiku([f'raw/look-{k}.png'],Q[k],'You check screenshots. Report only what you see.')
    except Exception as e: return k, repr(e)
with ThreadPoolExecutor(4) as x:
    for k,a in x.map(go,Q): print('==',k,'\n',a)
