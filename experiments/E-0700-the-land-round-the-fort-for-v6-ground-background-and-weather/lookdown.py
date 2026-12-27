import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
q='A side-on fantasy game: a cut-open fort in a landscape, the camera moved down into the ground (or not). Short answers. 1 What is seen, top to bottom? 2 Any horizontal line, gap, floating piece, see-through spot, or place where sky or trees show inside the ground? 3 Are the underground rooms whole and one under another with no break (they repeat on purpose)? 4 Rain, snow or fog inside the ground? 5 Does the ground stand back enough for the rooms to be read? 6 Anything broken?'
N='spring summer autumn winter bottom left right close top dragged'.split()
with T(5) as x:
  for n,r in zip(N,x.map(lambda n:K.L.ask([Image.open(f'raw/down/{n}.png').convert('RGB')],q),N)): print('==',n,r[:850],'\n')
