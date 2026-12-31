import sys; sys.path.insert(0,'../../tools'); from concurrent.futures import ThreadPoolExecutor
from art_vision import read_haiku
Q={'memories':"A character page; the paper at the right has a row of kind buttons, four big cards, a row of year buttons, a list in two columns with small icons, and a foot button. Say: does anything overlap, get cut, or run out of its box; is any icon missing or broken; is it easy to read; does it look crowded. Short.",
'people':"The same page with the kind People chosen. Say: does anything overlap or get cut; does each icon fit its line; anything looking wrong. Short.",
'small':"The same page with small entries shown. Say: does anything overlap or get cut; is the text of each line readable. Short.",
'table':"A dark page with a table of four columns; coloured rarity words stand under the people. Say: is any text cut, overlapping or hard to read. Short."}
def go(k):
    try: return k, read_haiku([f'raw/look-{k}.png'],Q[k],'You check screenshots. Report only what you see.')
    except Exception as e: return k, repr(e)
with ThreadPoolExecutor(4) as x:
    for k,a in x.map(go,Q): print('==',k,'\n',a)
