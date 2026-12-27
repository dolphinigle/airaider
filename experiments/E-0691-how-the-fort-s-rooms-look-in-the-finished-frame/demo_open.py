"""An open room as in the game: its picture cut (E-0651 open.py), the frame page's land behind it, the usual two workers in it.  python3 demo_open.py <Building> <tier> <land.webp> <out.webp> [land's left edge, 0-1]"""
import sys, re, glob, pathlib; import one_room as O; from PIL import Image
import importlib.util as U; q = U.spec_from_file_location('opn', glob.glob(O.H + '/../E-0651-*/open.py')[0]); P = U.module_from_spec(q); q.loader.exec_module(P); import cast as C
b, t, land, out = sys.argv[1:5]; at = float((sys.argv+['.3'])[5]); s = re.sub('[^a-z]+', '-', b.lower()); r = O.table()[b, int(t)]; D = pathlib.Path(O.H)/'raw/open'; (D/'pics/rooms').mkdir(parents=True, exist_ok=True)
Image.open(f'{O.H}/raw/pics/solo-{s}-t{t}.png').convert('RGB').resize((1774, 887), Image.LANCZOS).save(D/f'pics/rooms/{s}-t{t}.png'); P.RAW = D; P.GLASSLESS = (s,); room, a, l = P.cut(f'{s}-t{t}'); print(f'see-through {a:.1%}, magenta left {l:.2%}')
L = Image.open(land).convert('RGB'); print('land', L.size); k = max(1774/L.width, 887/L.height)*1.0; L = L.resize((round(L.width*k), round(L.height*k)), Image.LANCZOS); x = round((L.width-1774)*at); y = round((L.height-887)*.5); im = L.crop((x, y, x+1774, y+887)); im.paste(room, (0, 0), room)
for (kk, ff), (x, hh, y, l) in list(zip(C.five(b, C.cast()), r['people']))[:2]:
    q, px = C.sprite(kk, ff); z = .9*hh*7.2/(185*px)*O.Z; q = q.resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; im.paste(q, (round(O.RX+x*14.4*O.Z-q.width/2), round(O.RY+y*7.2*O.Z-q.height)), q)
im.save(out, quality=92)
