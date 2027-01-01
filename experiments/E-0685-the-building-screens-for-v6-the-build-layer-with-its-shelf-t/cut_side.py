"""E-0685: cut_side.py [file]: the small notes of the side quests and the ribbon of a new one, off their flat ground, into assets v6/quest-ui with their rows in pieces.json (folder 3's list, 2 January 2027); only a sheet of them on the board's wood: cut_side.py look <jpg>."""
import json, sys; from PIL import Image
exec(open('cut_board.py').read().split("\nQ = 'quest-board-piece/'")[0])
OUT = '/mnt/work/airaider/assets/v6/quest-ui/'; KEYS = ['company', *'catfolk-bazaar dragon-throne eastern-empire elven-woods northern-jarldom orc-horde southern-isles western-kingdom wolfkin-tribes'.split()]
pieces = {}
for k in KEYS: im = cut('side-' + k); im.thumbnail((900, 900), Image.LANCZOS); pieces['side-' + k] = (im, 300)
im = cut('side-new'); im.thumbnail((368, 368), Image.LANCZOS); pieces['side-new'] = (im, 92)
for k, (im, _) in pieces.items(): print(k, im.size, round(im.width / im.height, 2))
if sys.argv[1:2] == ['look']:
    wood = Image.open(OUT + 'board.webp').convert('RGB').resize((1620, 1260)); 
    for i, k in enumerate(KEYS): im = pieces['side-' + k][0].resize((390, round(390 * pieces['side-' + k][0].height / pieces['side-' + k][0].width))); wood.paste(im, (10 + i % 4 * 402, 30 + i // 4 * 405), im)
    im = pieces['side-new'][0]; wood.paste(im, (900, 960), im); wood.save(sys.argv[2], quality=92)
elif sys.argv[1:] == ['file']:
    rows = json.load(open(OUT + 'pieces.json'))
    for k, (im, wide) in pieces.items(): im.save(OUT + k + '.webp', quality=95, exact=True, alpha_quality=100); rows[k] = {'size': list(im.size), 'drawn': wide, **({} if k == 'side-new' else {'stretch': [120, 210, 120, 120]})}
    open(OUT + 'pieces.json', 'w').write(json.dumps(rows, indent=1))
