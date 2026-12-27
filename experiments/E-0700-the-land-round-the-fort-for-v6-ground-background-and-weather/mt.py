import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
p=lambda n:Image.open(f'raw/pics/{n}.png').convert('RGB')
J=[([p(f'f-mountains-{t}f'),p('t-taigaf')],'Two game pictures of a fort. FIRST: does the fort look as if it stands on top of a high mountain looking down over a deep valley, or on flat meadow? What says so? How different is it from the SECOND, 0-10 (10 = could never be confused)? In the first: any lone building, animal, bird, ship; anything broken, floating, a hard seam; solid rock beside both cellar floors? Beauty 0-10. Short.') for t in 'ab']
with X(2) as x: [print(r,'\n') for r in x.map(lambda j:K.L.ask(*j),J)]
