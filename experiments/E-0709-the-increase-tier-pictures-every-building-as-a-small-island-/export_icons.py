#!/usr/bin/env python3
"""The accepted increase-tier pictures for the game: python3 export_icons.py OUT   (OUT: what page.py OUT just cut)
  -> assets v6/fort/increase-tier/<building>-t<tier>.webp; the original sheets, hard links -> raw/final/<building>.png, and -kept.png where some tiers come from the sheet before (page.py KEEP)"""
import sys, os, re, shutil, glob, ast; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; A = os.path.realpath(H+'/../../../assets/v6/fort')+'/increase-tier'; os.makedirs(A, exist_ok=True); os.makedirs(H+'/raw/final', exist_ok=True)
KEEP = ast.literal_eval(re.search(r"^KEEP = (\{.*?\})", open(H+'/page.py').read(), re.M)[1]); F = sorted(glob.glob(O+'/room-*-[1-4].webp')); B = {os.path.basename(f)[5:-7] for f in F}; assert len(B) == 53 and len(F) == 212, (len(B), len(F))
for f in F: n = os.path.basename(f)[5:-7]; shutil.copyfile(f, f'{A}/{n}-t{f[-6]}.webp')
def link(a, b): os.path.exists(b) and os.remove(b); os.link(a, b)
for n in B:
    link(f'{H}/raw/pics/room-{n}.png', f'{H}/raw/final/{n}.png')
    if 'room-'+n in KEEP: link(f'{H}/raw/pics/old/room-{n}-1.png', f'{H}/raw/final/{n}-kept.png')
bad = [f for f in glob.glob(A+'/*.webp') if (lambda i: i.mode != 'RGBA' or i.getchannel('A').getextrema() != (0, 255) or min(i.size) < 480)(Image.open(f))]
print(len(os.listdir(A)), 'in the assets;', len(os.listdir(H+'/raw/final')), 'originals; odd:', bad, sum(os.path.getsize(f) for f in glob.glob(A+'/*'))//2**20, 'MB')
