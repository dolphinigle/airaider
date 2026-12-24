"""How see-through is each layer really?  python3 alpha.py <name> ...: share of pixels by alpha, and the mean colour of the half see-through ones"""
import sys, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
B = [0, 8, 40, 90, 160, 220, 247, 256]
def one(n):
    a = np.asarray(Image.open(f'raw/pics/rooms/{n}.png').convert('RGBA').resize((836, 470), Image.NEAREST)); A = a[..., 3]; m = (A >= 8) & (A < 247)
    return n+': '+' '.join(f'{lo}-{hi-1}:{100*((A >= lo)&(A < hi)).mean():.1f}' for lo, hi in zip(B, B[1:]))+(f'  half colour {a[m][:, :3].mean(0).round().astype(int).tolist()}' if m.any() else '')
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: print('\n'.join(ex.map(one, sys.argv[1:])))
