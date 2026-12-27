import look as K, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q='A fort in a landscape. Look ONLY at the land and sky outside the fort and its fences, not at the fort, its rooms, yard or cellars. List with place (left/middle/right, height %%) every: ship or boat; bird; animal; person or caravan; building, ruin, statue, tower, windmill, bridge, village, tent; smoke or steam; beam of sunlight. Say "none" for a kind that is not there. Short.'
def one(n):
    P=Image.open(f'{K.H}/raw/pics/{n}.png').convert('RGB'); return n,K.L.ask([P.crop((0,0,836,730)).resize((1254,1095)),P.crop((836,0,1672,730)).resize((1254,1095))],'Left half, then right half of one picture. '+Q)
if __name__=='__main__':
    with X(6) as x: [print('==',n,a,'\n') for n,a in x.map(one,sys.argv[1:])]
