"""python3 sheetlook.py <picture id> ...   an emblem sheet asked cheaply (Haiku)"""
import sys, os; R = os.path.abspath('raw/pics')+'/'; os.chdir('../E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather'); sys.path.insert(0, '.'); import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
q = 'Six flag emblems on one sheet. Short: name each; is each whole and clear, also when seen tiny? Does it look like a hand-cut woodcut or block print, or like a clean modern cartoon? How are lines, shade and fill done; which colours? Anything touching, cut off or wrong? Looks x/10.'
with T(3) as x: [print('==', n, r, '\n') for n, r in zip(sys.argv[1:], x.map(lambda n: K.L.ask([Image.open(R+n+'.png').convert('RGB')], q), sys.argv[1:]))]
