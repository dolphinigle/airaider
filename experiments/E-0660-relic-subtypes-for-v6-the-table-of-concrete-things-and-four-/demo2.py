"""Twelve relics of the table drawn, from their own looks: python3 demo2.py prompts | page (then api.py jobs-demo2.txt, cutst.py demob)"""
import base64, io, json, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); import style, table
PICK = [('morale', 2), ('hp', 3), ('intelligence', 4), ('crafting', 5), ('arena', 2), ('artistry', 3), ('farm', 4), ('ranged', 5), ('scribes-room', 2), ('training-hall', 3), ('survival', 4), ('constitution', 5)]
R = [next(r for r in table.rows([k]) if r[1] == s and r[2] == 1) for k, s in PICK]
if sys.argv[1] == 'prompts':
    for k in range(3): open(f'prompts/st-demob-{k + 1}.txt', 'w').write(style.text('wood', [r[6].rstrip('.').replace(r[6][0], r[6][0].lower(), 1) for r in R[k * 4:k * 4 + 4]]))
    open('jobs-demo2.txt', 'w').write(''.join(f'st-demob-{k} 1536x1536\n' for k in (1, 2, 3)))
if sys.argv[1] == 'page':
    from PIL import Image
    def uri(n): q = Image.open(f'raw/style/demob-{n}.png').convert('RGBA'); q.thumbnail((480, 480), Image.LANCZOS); b = io.BytesIO(); q.save(b, 'webp', quality=90); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    json.dump([dict(effect=table.EFF[r[0]][1], star=r[1], type=r[3], name=r[4], line=r[5], does='its holder ' + table.EFF[r[0]][2], pic=uri(n)) for n, r in enumerate(R)], open('raw/page/demo.json', 'w'), ensure_ascii=False)
for r in R: print(r[1], r[0], '|', r[3], '|', r[4], '|', r[5], '|', r[6])
