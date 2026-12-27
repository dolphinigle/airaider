import sys, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
P=lambda n: Image.open(f'{K.H}/raw/pics/{n}.png').convert('RGB')
Q='A finished landscape for a game. Short and plain. 1 Describe the middle at the bottom: is there a road, where does it start, how does it go, where is it lost? 2 Does it belong to the land, or does any part (a clump of trees, a patch of grass, a rectangle) look pasted, too sharp, too small, too dark or in another light? Where, in percent? 3 Are the trees beside the road in keeping with the other trees? 4 Does the road look right where the ground is cut at the front? 5 Beauty 1-10, how natural the road is 1-10, the worst thing.'
J=[(f'{i} {k}',[im],Q) for i in sys.argv[1:] for k,im in (('whole',P(i+'-land')),('middle',P(i+'-land').crop((420,380,1252,848)).resize((1664,936),Image.LANCZOS)))]
with T(4) as x: [print('==',*r,'\n') for r in x.map(lambda j:(j[0],K.L.ask(j[1],j[2])),J)]
