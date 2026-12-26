"""Haiku on finished roofs, by id: python3 asksheet.py c-3p t2-c-5bp c-3pw ...   one line each"""
import sys, os, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
def one(i):
    P = lambda f: Image.open(f'{L.H}/raw/{f}.png').convert('RGB').resize((1086, round(1086*Image.open(f'{L.H}/raw/{f}.png').height/Image.open(f'{L.H}/raw/{f}.png').width)))
    snow = i[-1] == 'w'; return i, L.ask([P('plan/'+i), P('pics/'+i)], ('First a finished roof picture, second the same in snow. ' if snow else 'First the plan or the older drawing of a roof, second the finished roof. ')+'Answer in one line, five short parts divided by |: do outline, foot and both ends match (yes/no, what) | anything cut off at the picture\'s edge (yes/no) | any gold metal trim (yes/no, where) | prettiness 1-10 | the one real fault, or none.')
if __name__ == '__main__':
    with T(6) as x: [print(i, '::', a.replace('\n', ' ')[:330]) for i, a in x.map(one, [i for i in sys.argv[1:] if os.path.exists(f'{L.H}/raw/pics/{i}.png')])]
