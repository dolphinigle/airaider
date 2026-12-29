"""Haiku reads where each decoration's effect starts -> points.json, and a check picture with the places marked.  python3 points.py"""
import sys, json, re; from concurrent.futures import ThreadPoolExecutor as T; from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '../../tools'); from art_vision import read_haiku
S = '/tmp/claude-1000/s/986768924743/scratchpad/'; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
ASK = {1: 'the blue flame in the helmet (1 box, name "flame")', 2: 'the glowing coals under the urn (1 box, "coals"); the tip of the spout or the lid where steam would come out (1 box, "steam")', 3: 'the glass globe itself, only the ball (1 box, "ball")',
       4: 'every hanging lantern (a box each, "lantern"); the whole area with roses (1 box, "roses")', 5: 'the flame of every single candle (a small box each, "flame")', 6: 'the glass lamp head, only the glass part (1 box, "glass")',
       7: 'the round crown of blossom (1 box, "crown")', 8: 'the falling water between the bowls (a box for each fall, "fall"); the surface of the lowest bowl (1 box, "pool"); the very top of the fountain where water comes out (1 box, "top")', 9: 'the cluster of crystals, without its foot (1 box, "crystals"); the tips of the three tallest crystals (a small box each, "tip")'}
def grid(i):
    im = Image.open(f'raw/page/img/glow-{i}.webp').convert('RGBA'); k = 1000/im.height; im = im.resize((round(im.width*k), 1000), Image.LANCZOS); g = Image.new('RGBA', (im.width+60, 1040), '#8c8c8c'); g.alpha_composite(im, (50, 30)); d = ImageDraw.Draw(g)
    for q in range(11):
        x, y = 50+im.width*q/10, 30+100*q; d.line([(x, 30), (x, 1030)], fill='#00e5ff' if q % 5 else '#ff00d4', width=1); d.line([(50, y), (50+im.width, y)], fill='#00e5ff' if q % 5 else '#ff00d4', width=1); d.text((x-8, 6), str(q*10), fill='white', font=F); d.text((6, y-10), str(q*10), fill='white', font=F)
    p = f'{S}pt-{i}.png'; g.convert('RGB').save(p); return p
def read(i):
    a = read_haiku([grid(i)], f'A drawing of a decoration with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the drawing. Give the place of: {ASK[i]}. Read the numbers carefully from the grid lines. Answer with JSON only: [{{"name":"..","x":centre x,"y":centre y,"w":width,"h":height}}], all in percent.', 'You read places on a grid exactly.')
    return i, json.loads(re.search(r'\[.*\]', a, re.S)[0])
if __name__ == '__main__':
    R = dict(T(5).map(read, ASK)); json.dump(R, open('points.json', 'w'), indent=0); s = Image.new('RGB', (1500, 1240), '#8c8c8c')
    for i, L in R.items():
        im = Image.open(f'raw/page/img/glow-{i}.webp').convert('RGBA'); d = ImageDraw.Draw(im)
        for n, q in enumerate(L): w, h = im.size; d.rectangle([(q['x']-q['w']/2)*w/100, (q['y']-q['h']/2)*h/100, (q['x']+q['w']/2)*w/100, (q['y']+q['h']/2)*h/100], outline='#ff00d4', width=3)
        s.paste(im, (((i-1) % 5)*300+10, (i-1)//5*620+10), im); im2 = Image.new('RGB', im.size, '#8c8c8c'); im2.paste(im, (0, 0), im); im2.resize((im.width*2, im.height*2)).save(f'{S}pc-{i}.png'); print(i, [(q['name'], q['x'], q['y'], q['w'], q['h']) for q in L])
