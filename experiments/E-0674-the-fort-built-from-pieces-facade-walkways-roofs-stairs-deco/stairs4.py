"""Round 24: the stairs without the pillar at their foot (the designer: "remove it. same with T1").  python3 stairs4.py plan | cut"""
import sys, os, json, numpy as np; from PIL import Image; import bulk as B
H = B.H; O = H+'/raw/page/k'; SRC = H+'/raw/kit/pillar'; SETS = {'stair1n': ['stair-3', 'stair-4', 'stair-5'], 'stair2n': ['t2-stair-0', 't2-stair-1', 't2-stair-2']}
def src(n):
    os.makedirs(SRC, exist_ok=True); f = f'{SRC}/{n}.png'
    if not os.path.exists(f): Image.open(f'{O}/{n}.webp').convert('RGBA').save(f)
    return Image.open(f)
def plan():
    for i, N in SETS.items():
        im = Image.new('RGB', (1672, 941), B.M)
        for k, n in enumerate(N): s = src(n); im.paste(s, (40+k*550, 8), s)
        im.save(f'{H}/raw/plan/{i}.png'); t, p = ('a small log fort', 'thick round log post') if i[5] == '1' else ('a small castle', 'stacked stone pillar')
        open(f'{H}/prompts/{i}.txt', 'w').write(f'The attached picture shows three finished steep wooden stairs of {t}, side by side, for a side-view game. Redraw the same picture: every step, side beam and handrail stays where it is, with the same size, colours and light. Change only the foot of each stair: the {p} at the bottom left is gone, with everything that stood on it. There the stair simply begins with its lowest step on the floor, all its steps and its side beam in full view, and the handrail starts on one slim wooden post, as thin as the one at the top, standing on the lowest step.\n\nEverything else, also where the pillar stood, is one flat, even magenta, #FF00FF. No shadow or glow lies on the magenta, and nothing is pink or purple.\n\nStyle: Richly detailed Japanese mobile RPG anime art in vibrant colour, smooth digital colouring, sharp controlled linework, hard-edged cel shadows, highly polished. No people. No text, letters or numbers anywhere.')
    open(H+'/raw/queue-st.txt', 'w').write(''.join(f'{i} {i}\n' for i in SETS))
def cut():
    import pieces3 as Q; f = H+'/raw/kit/kit3.json'; J = json.load(open(f)); K = {}
    for i, N in SETS.items():
        im = Q.load(i)
        for k, n in enumerate(N):
            s = src(n); c = im.crop((40+k*550-8, 0, 40+k*550+s.width+8, 941)); b = c.getbbox(); p = J[n]; print(n, s.size, 'now', b); c = c.crop(b); Q.save(c, n, p[2]+8-b[0], p[3]+8-b[1], K, 94)
            if n == 'stair-3': Q.save(c, 'stair-1', *K[n][2:], K, 94)
    J.update(K); json.dump(J, open(f, 'w'))
if __name__ == '__main__': {'plan': plan, 'cut': cut}[sys.argv[1]]()
