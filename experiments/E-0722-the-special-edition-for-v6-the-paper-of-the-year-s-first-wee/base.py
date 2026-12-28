"""The usual paper as the base: paper-3 (first week of spring) with paper-2's News column -> raw/pics/base.png"""
from PIL import Image
D='../../docs/img/concept-art/screens/'
a=Image.open(D+'paper-3-no-events-week.jpg').convert('RGB'); b=Image.open(D+'paper-2-company-week.jpg').convert('RGB')
a.paste(b.crop((0,268,412,926)),(0,283)); a.save('raw/pics/base.png')
