"""Keeps the accepted board and takes from a drawing only the window and the picked note's glow. python3 mock/lay.py <drawing> <out>"""
import os, sys, numpy as np; from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); d, o = sys.argv[1:3]
A = Image.open('../../docs/img/concept-art/screens/quest-1-selection.jpg').convert('RGB'); B = Image.open(f'raw/pics/{d}.png').convert('RGB'); print(B.size); A = A.resize((1672, 941), Image.LANCZOS); B = B.resize(A.size, Image.LANCZOS)
D = np.abs(np.asarray(A).astype(int) - np.asarray(B).astype(int)).mean(2); print('posters', D[60:930, 10:1036].mean().round(1), 'notes', [D[y0:y1, x0:x1].mean().round(1) for x0, y0, x1, y1 in ((1056, 72, 1348, 290), (1364, 72, 1656, 290), (1056, 306, 1348, 522), (1364, 306, 1656, 522))]); print('rows', [(y, int(D[y:y + 8, 1060:1650].mean())) for y in range(516, 941, 8)][:8], [(y, int(D[y:y + 4, 1060:1650].mean())) for y in range(905, 941, 4)])
m = Image.new('L', A.size, 0); m.paste(255, (1044, 528, 1672, 941)); m.paste(255, (1350, 60, 1672, 300)); Image.composite(B, A, m.filter(ImageFilter.GaussianBlur(1.5))).save(f'raw/pics/{o}.png')
