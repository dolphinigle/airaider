#!/usr/bin/env python3
"""E-0427 v6: the eight chibi room tiles of E-0426 round 6 (cut/chibi8-t1..8.jpg, in the other session's worktree) copied beside the page as a/c-1..8.jpg.
usage: chibi.py <out dir> [cut dir]"""
import os, sys
from PIL import Image
CUT = sys.argv[2] if len(sys.argv) > 2 else '/home/irvan/airaider-fix/experiments/E-0426-side-on-hold-room-art-trial/cut'
for t in range(1, 9):
    im = Image.open(os.path.join(CUT, f'chibi8-t{t}.jpg')).convert('RGB'); im.thumbnail((640, 640), Image.LANCZOS); im.save(os.path.join(sys.argv[1], 'a', f'c-{t}.jpg'), 'JPEG', quality=86)
print('8 chibi tiles')
