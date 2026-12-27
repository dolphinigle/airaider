import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
J=[('plains',836,150),('waterside',836,60),('marsh',0,240),('marsh',836,240),('tundra',0,130),('savanna',0,200)]
def one(j): k,x,y=j; return j,K.L.ask([Image.open(f'raw/pics/t-{k}f{v}.png').convert('RGB').crop((x,y,x+836,y+470)).resize((1672,940)) for v in ('1','')],'A piece of a landscape before and after an edit. In the SECOND: is any animal, bird, boat or ship left in the land outside the fort? Where? Any smeared or patched spot? Two lines.')
with X(6) as x: [print(*r,'\n') for r in x.map(one,J)]
