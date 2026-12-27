"""Is a painting usable: does the frame stand where it was given (shift of each room's walls, px), and what does Haiku see.  python3 check.py <style-t1-l> ...   (--no-ask: only the numbers)"""
import sys, os, glob; import numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L, words as T
Z = 1536/3720; Y0 = -400-1028/Z/2
def g(f): a = np.asarray(Image.open(f).convert('L').resize((1536, 1029), Image.LANCZOS)).astype(float); return np.hypot(*np.gradient(a))
def shift(a, b, m, R=9):   # best shift of the frame's edges round one room, all shifts at once (FFT)
    q = m.any(1).nonzero()[0]; r = m.any(0).nonzero()[0]; k = np.s_[q[0]:q[-1]+1, r[0]:r[-1]+1]; A, B = (a*m)[k], b[k]; c = np.fft.irfft2(np.conj(np.fft.rfft2(A))*np.fft.rfft2(B), A.shape); dy, dx = max(((y, x) for y in range(-R, R+1) for x in range(-R, R+1)), key=lambda v: c[v]); return dx, dy
def one(n):
    s, t, h = n.rsplit('-', 2); f = f'{H}/raw/pics/{n}.png'; im = Image.open(f); a, b = g(f'{H}/raw/plan/{t}-{h}.png'), g(f); grey = np.abs(np.asarray(Image.open(f'{H}/raw/plan/{t}-{h}.png').convert('RGB')).astype(int)-185).max(2) < 6; o = []
    for i in range(6):
        c, r = i % 2, 1-i//2; x, y = (c*1600+80-(-420 if h == 'l' else -100))*Z, (-r*784-720-Y0)*Z; m = np.zeros(a.shape, bool); m[max(0, int(y)-26):int(y+297)+26, max(0, int(x)-26):int(x+595)+26] = 1; m &= ~grey; m[int(y)+14:int(y)+270, int(x)+18:int(x)+577] = 0; o.append(shift(a, b, m))
    N = [T.room(b, int(t[1]), i > 3)[0] for i, b in enumerate(T.FORT[h])]; q = '' if '--no-ask' in sys.argv else L.ask([f], f'A game fort cut open: six rooms, two a row. They should be: {", ".join(N)} (left to right, top to bottom). For each room, one short line: is it plainly that room, its main colours, and its brightness (dark, middle, bright). Then: any people, any letters or numbers, any flat grey left unpainted, any room with a ceiling? Then in two lines: the art style as you see it, and which rooms are hard to tell apart when the picture is small.')
    return f'== {n} {im.size} frame moved by (x, y) px a room: {o}\n{q}'
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as x: [print(r) for r in x.map(one, [q for q in sys.argv[1:] if q[0] != '-'])]
