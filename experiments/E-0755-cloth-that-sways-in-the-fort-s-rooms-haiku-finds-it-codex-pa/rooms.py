"""Which pictures: SET=fort (the default) or SET=quest. size, the finished picture, and the one to paint from (outdoors flat magenta)"""
import os, json, glob; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SET = os.environ.get('SET', 'fort'); W, HH = (1672, 941) if SET == 'quest' else (1774, 887)
F9 = glob.glob(H + '/../E-0691-*/raw/final')[0]; QP = glob.glob(H + '/../E-0676-*')[0] + '/raw/pics'
def path(r):
    f = f'{H}/raw/port/painted/{r}.webp'      # the Ports' sky is cut open afterwards (portgame.py)
    if os.path.exists(f): return f
    return f'{QP}/{r}.webp' if SET == 'quest' else f'{H}/../../v6/fort/rooms/{r}.webp'
def base(r):
    """the picture Codex gets: the accepted fort room as painted; a quest room laid on flat magenta where its sky is open"""
    if r.endswith(('-winter', '-spring', '-autumn')): return glob.glob(H + '/../E-0739-*')[0] + f'/raw/pics/{r}.png'      # drawn over the room as it is, so everything stands where it stood
    if SET != 'quest': return f'{F9}/{r}.png'
    f = f'{H}/raw/base/{r}.png'
    if not os.path.exists(f): os.makedirs(H + '/raw/base', exist_ok=True); g = Image.open(path(r)).convert('RGBA'); o = Image.new('RGB', g.size, '#ff00ff'); o.paste(g, (0, 0), g); o.save(f)
    return f
