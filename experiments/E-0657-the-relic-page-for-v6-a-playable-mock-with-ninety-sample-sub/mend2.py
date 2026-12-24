# Two slips in c2-relic-c mended in the picture: "Ebrik" -> "Edrik" (the b mirrored into a d), Survival's second star half gold
from PIL import Image
import numpy as np
a = np.asarray(Image.open('raw/pics/c2-relic-c.png').convert('RGB')).copy(); o = a.copy()
a[396:421, 1125:1139] = o[396:421, 1125:1139][:, ::-1]
e = lambda x, y: np.hypot(*np.gradient(o[y:y + 17, x:x + 17].astype(float).sum(2))).ravel()
c, dx, dy = max((np.corrcoef(e(879, 607), e(879 + dx, 607 + dy))[0, 1], dx, dy) for dx in range(14, 23) for dy in range(-2, 3)); print('star offset', dx, dy, round(c, 2))
a[607 + dy:624 + dy, 879 + dx:887 + dx] = o[607:624, 879:887]
Image.fromarray(a).save('raw/pics/c2-relic-e.png')
