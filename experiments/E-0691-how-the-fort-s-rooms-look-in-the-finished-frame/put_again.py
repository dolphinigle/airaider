"""After the designer's word: rooms of a stage folder (stage.py, then E-0796 again.py) into the game's assets, with the order and facing of their places.  put_again.py <folder> <room> ..   Other fields of the row (seasons) stay unless the last argument is -fresh."""
import sys, json, shutil, pathlib
D = pathlib.Path(sys.argv[1]); A = pathlib.Path('/mnt/work/airaider/assets/v6/fort/rooms'); J = A/'rooms.json'; fresh = '-fresh' in sys.argv; names = [a for a in sys.argv[2:] if a != '-fresh']
R, S, O = json.loads(J.read_text()), json.loads((D/'rooms/rooms.json').read_text()), json.loads((D/'orders.json').read_text())
for n in names:
    row, o = dict(S[n]), O[n]; row['people'] = [[*row['people'][i][:3], int(o['mirrored'][i])] for i in o['order']]
    R[n] = row if fresh else {**R.get(n, {}), **row}; shutil.copyfile(D/f'rooms/{n}.webp', A/f'{n}.webp')
J.write_text('{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in sorted(R.items()))+'\n}\n'); print(len(names), 'rooms put in')
