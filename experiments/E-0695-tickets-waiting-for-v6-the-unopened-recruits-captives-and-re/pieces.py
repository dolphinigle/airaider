#!/usr/bin/env python3
"""E-0695: the three pieces of the page Fortune, cut for v6/apps/game/Kit/printed."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
OUT = sys.argv[1]
im = np.asarray(Image.open('raw/pics/button-open.png').convert('RGB')).astype(float)
# How much of a point is magenta: only the ground has red and blue far over green.
key = np.clip((np.minimum(im[..., 0], im[..., 2]) - im[..., 1]) / 200, 0, 1)
ground = ndimage.label(key > .5)[0]; ground = ground == ground[0, 0]
near = ndimage.binary_dilation(ground, iterations=3)
alpha = np.where(ground, 0, np.where(near, 1 - key, 1))
colour = np.where(alpha[..., None] > .05, (im - (1 - alpha[..., None]) * np.array([255, 0, 255])) / np.maximum(alpha[..., None], .05), 0)
b = Image.fromarray(np.dstack([np.clip(colour, 0, 255), alpha * 255]).astype('uint8'), 'RGBA')
b = b.crop(b.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); b.thumbnail((1200, 400), Image.LANCZOS)
w = Image.open('raw/pics/wheel-2.png'); w = w.crop(w.getchannel('A').getbbox()); w.thumbnail((320, 320), Image.LANCZOS)
f = Image.open('raw/pics/frieze3.png').convert('RGB'); g = np.asarray(f.convert('L')); paper = np.median(g); dark = g < paper - 30
ys, xs = np.where(ndimage.binary_opening(dark, iterations=1)); f = f.crop((xs.min() - 6, ys.min() - 6, xs.max() + 6, ys.max() + 6))
a = np.asarray(f).astype(float); a = np.clip(a / np.median(a.reshape(-1, 3), 0) * 255, 0, 255); f = Image.fromarray(a.astype('uint8'))
for name, one in dict([('button-open', b), ('fortune-wheel', w), ('fortune-procession', f)]).items(): one.save(f'{OUT}/{name}.webp', lossless=True, exact=True); print(name, one.size)
