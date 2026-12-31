import sys,glob; sys.path.insert(0,'../../tools'); import art_vision as V
from concurrent.futures import ThreadPoolExecutor
Q="This is a screenshot of a popup window in a fantasy game, over a darkened screen. It explains one thing of the game: a trait, an attribute, a skill or a person. The row of buttons above the game screen is not part of it. Look closely and list every visual fault you see: text that overlaps something, text that is cut off, an icon that is missing or unrecognisable, a sign or number that hides a face or a name, uneven spacing, words hard to read against their ground. For each say exactly where. Then say in one sentence what the popup tells the player. If you see no fault, say so."
f=lambda s:(s,V.read_haiku([f'raw/look/{s}.jpg'],Q,'You check pictures of a game screen for visual faults. Report only what you see.'))
with ThreadPoolExecutor(4) as ex:
    for s,r in ex.map(f,sys.argv[1:]): print('##',s,'\n',r if isinstance(r,str) else r,'\n')
