# The final drawings as the page's "Drawn" pictures: python3 mock/build-final.py <farm id> <smithy id>
import os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for b, i in zip(('farm', 'smithy'), sys.argv[1:]): Image.open(f'{H}/../raw/pics/{i}.png').convert('RGB').save(f'{H}/look/final-{b}.jpg', quality=93); print(b, i, os.path.getsize(f'{H}/look/final-{b}.jpg') // 1024, 'KB')
