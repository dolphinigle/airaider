# The final drawings as the page's "Drawn" pictures: python3 mock/build-final.py <farm id> <smithy id> <farm upgrades id>
import os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for b, i in zip(('final-farm', 'final-smithy', 'ups-farm'), sys.argv[1:]): Image.open(f'{H}/../raw/pics/{i}.png').convert('RGB').save(f'{H}/look/{b}.jpg', quality=93); print(b, i, os.path.getsize(f'{H}/look/{b}.jpg') // 1024, 'KB')
