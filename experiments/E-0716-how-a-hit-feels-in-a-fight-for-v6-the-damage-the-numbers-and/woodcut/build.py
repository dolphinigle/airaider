"""The woodcut as a filter on real v5 art: build.py <out folder> -> index.html (one file, pictures inside)"""
import base64, io, json, os, sys; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../../../v5/public/'; O = sys.argv[1]; os.makedirs(O, exist_ok=True)
U = V + 'img/units/'; P = {'twin': H + '/../raw/pics/twin-1.png', 'script': H + '/script-twin.png', 'room': V + 'loc/ruins/skeletons/cut/room-paupers-field.png', 'orc0': U + 'orc-man/two-handed-heavy-idle.webp', 'orc1': U + 'orc-man/two-handed-heavy-windup.webp', 'orc2': U + 'orc-man/two-handed-heavy-attack.webp',
     'foe0': U + 'foes/type/skeletons-idle.webp', 'foe1': U + 'foes/type/skeletons-hurt.webp', 'b1': U + 'elf-woman/holy-idle.webp', 'b2': U + 'catkin-woman/bow-idle.webp', 'b3': U + 'foes/arch/skeletons--alchemist-idle.webp'}
def uri(f):
    im = Image.open(f); b = io.BytesIO(); im.save(b, 'WEBP', quality=88); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for k, f in list(P.items()):
    if not os.path.exists(f): print('missing', f); P.pop(k)
box = {k: Image.open(f).convert('RGBA').getchannel('A').point(lambda a: 255 * (a > 40)).getbbox() for k, f in P.items()}
open(O + '/index.html', 'w').write(open(H + '/page.html').read().replace('/*IMG*/', json.dumps({k: uri(f) for k, f in P.items()})).replace('/*BOX*/', json.dumps(box)))
print(box, os.path.getsize(O + '/index.html') // 1000, 'kB')
