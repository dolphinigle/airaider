"""the 16 of the demo read once more with the same words (tag -db), to see how far two reads agree"""
from demo16 import *
if __name__ == '__main__':
    from concurrent.futures import ThreadPoolExecutor as X; h0 = read.hint; read.hint = lambda u, g: h0(u, g) + told(u, g)
    def one(z):
        try: ask(z[0], z[1], load(z[0])[0], '-db'); return 1
        except Exception as e: print('ERR', z, repr(e)[:300], flush=True); return 0
    with X(9) as ex: print('read', sum(ex.map(one, [(u, k) for u in ALL for k in range(3)])), time.strftime('%H:%M:%S'), flush=True)
