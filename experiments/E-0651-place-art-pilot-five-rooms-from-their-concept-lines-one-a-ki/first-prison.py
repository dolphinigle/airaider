"""The two earlier Prisons (A = round 8's one cell, B = round 12's), uncropped, with our sprites at the approved size.  python3 first-prison.py"""
import sys, runpy, json, land, fit as F; from PIL import Image; P = F.P
for r in sys.argv[1:] or ('prisonA-T3s', 'prisonB-T3s', 'prisonN-T3s'):
    F.CAST[f'rooms/{r}'] = F.CAST['rooms/prison-T3s']; k = f'rooms/{r}-X'
    land.behind(r+'-WB', 'plains', 2, 1, None, 700).resize((1672, 941), Image.LANCZOS).save(F.RAW/f'pics/{k}.png'); Image.open(F.RAW/f'pics/rooms/{r}-WF.png').save(F.RAW/f'pics/{k}-front.png')
    sys.argv = ['cells.py', r]; runpy.run_path('cells.py')
