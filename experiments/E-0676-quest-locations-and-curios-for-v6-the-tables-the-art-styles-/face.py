"""E-0676: which way does it face? The sides are painted, since Haiku mixes up left and right. face.py cut .."""
from pic import PIC
import sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor; from look import ask
def go(k):
    i = Image.open(PIC(f'raw/cuts/{k}.png')).convert('RGBA'); h = 700; i = i.resize((round(i.width * h / i.height), h)); b = Image.new('RGB', (i.width + 400, h + 60), (128, 128, 128)); b.paste((220, 40, 40), (0, 0, 120, h + 60)); b.paste((40, 80, 230), (b.width - 120, 0, b.width, h + 60)); b.paste(i, (200, 30), i); f = f'raw/play/face-{k}.jpg'; b.save(f)
    return k, [ask('A red bar and a blue bar stand at the two sides. Towards which bar is the figure turned: where do its nose, chest, knees and feet point (for a thing: its front, lock or opening)? Answer with one word: RED, BLUE, or FRONT if it looks straight at us.', f).split()[-1] for _ in range(2)]
with ThreadPoolExecutor(6) as ex: [print(*r) for r in ex.map(go, sys.argv[1:])]
