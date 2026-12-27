import look as K, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q='Two crops of one game picture: the plants left and right of a fort, with small people in the fort\'s rooms and yard for size. Compared with a person: how long is the biggest single leaf, how big the biggest flower, how high the bushes and the trees? Is any plant, stone or animal giant for these people? One line each, then "SIZE OK" or "SIZE WRONG: what".'
def one(n): P=Image.open(f'{K.H}/raw/pics/{n}.png').convert('RGB'); return n,K.L.ask([P.crop((0,400,560,760)),P.crop((1112,400,1672,760))],Q)
if __name__=='__main__':
    with X(6) as x: [print('==',n,a,'\n') for n,a in x.map(one,sys.argv[1:])]
