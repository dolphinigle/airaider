import look as K, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q='The same game picture twice; only the earth under the fort differs. Which is more beautiful and better joined with the fort\'s cellars and the grass, first or second, and why? Is anything in the second odd: seams, a cut-off tuft, a hole, open land beside the cellars, too busy? Short.'
with X(6) as x: [print('==',n,a,'\n') for n,a in x.map(lambda n:(n,K.L.ask([Image.open(f'{K.H}/raw/pics/f-{n}{t}.png').convert('RGB').crop((0,560,1672,941)) for t in 'rf'],Q)),sys.argv[1:])]
