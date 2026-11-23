# E-0391: builds page/index.html from page/src.html, each IMG_<name> replaced by samples/<name>.jpg as a data URI (re-encoded to at
# most 1600 px wide, so the page stays well under 16 MB).   python3 page/build.py
import base64, io, os, re
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); samples = os.path.join(os.path.dirname(here), 'samples')
src = open(os.path.join(here, 'src.html')).read()
def uri(m):
    im = Image.open(os.path.join(samples, m.group(1) + '.jpg')).convert('RGB')
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
out = re.sub(r'IMG_([A-Za-z0-9_-]+)', uri, src)
open(os.path.join(here, 'index.html'), 'w').write(out); print('ok', len(out) / 1e6, 'MB')
