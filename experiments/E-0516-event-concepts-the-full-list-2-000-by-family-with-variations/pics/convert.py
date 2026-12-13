# E-0516 full run: raw/<ID>.png -> ~/airaider/assets/v5/public/img/events/<ID>.webp at full size (the game ships on Steam: never shrink),
# webp quality 90. Usage: convert.py ID...  or  convert.py --sweep (every raw png of a prompts-all id with no webp yet).
# A png that does not open is a broken copy: it is deleted so the launcher draws it again. Prints one line a picture.
import os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(here, 'raw')
DEST = os.path.join(os.path.expanduser('~'), 'airaider', 'assets', 'v5', 'public', 'img', 'events')

def convert(pid):
    src, out = os.path.join(RAW, pid + '.png'), os.path.join(DEST, pid + '.webp')
    try:
        with Image.open(src) as im: im.verify()
        with Image.open(src) as im:
            im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
            if im.mode == 'RGBA' and im.getextrema()[3][0] == 255: im = im.convert('RGB')
            os.makedirs(DEST, exist_ok=True)
            tmp = out + '.tmp'
            im.save(tmp, 'WEBP', quality=90, method=4)
            os.replace(tmp, out)
            print(f'{pid}: {im.size[0]}x{im.size[1]} {os.path.getsize(out) // 1024} KB' + ('' if im.size == (1536, 1024) else ' (not 1536x1024, kept as drawn)'))
            return True
    except FileNotFoundError:
        print(f'{pid}: no png'); return False
    except Exception as e:  # a partial or broken copy
        print(f'{pid}: broken png ({e}); deleted to redraw'); os.remove(src); return False

if __name__ == '__main__':
    if sys.argv[1:] == ['--sweep']:
        ids = [l.strip() for l in open(os.path.join(here, 'prompts-all', 'queue.txt')) if l.strip()]
        todo = [i for i in ids if os.path.exists(os.path.join(RAW, i + '.png')) and not os.path.exists(os.path.join(DEST, i + '.webp'))]
    else:
        todo = sys.argv[1:]
    ok = sum(convert(i) for i in todo)
    sys.exit(0 if ok == len(todo) else 1)
