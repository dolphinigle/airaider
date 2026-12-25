import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/mock')
from sheet import *
ART['box4'] = P + 'box-41c.webp'
S = {'woods': [("Robbers' Woods", 184, [('grain', 'grey', 20), ('cage', 'green', '★★')])], 'week1': [('week 1', 690, [('box3', 'blue', '★★★')])], 'week2': [('week 2', 610, [('box4', 'purple', '★★★★')])]}
for k, T2 in S.items(): shot('<meta charset=utf-8><style>' + CSS % (P, 205) + '</style>' + ''.join(f'<div class=r><div class=g><i></i>{g}</div>{"".join(item("a", *x) for x in L)}</div>' for q, g, L in T2), 'sheet3-' + k, 700, 235)
from PIL import Image
im = Image.open(H + '/raw/pics/n1-find.png').convert('RGB'); W, Y = im.size; im.crop((int(W * .66), int(Y * .78), W, Y)).resize((1392, 506)).save(R + '/find-corner.png')
