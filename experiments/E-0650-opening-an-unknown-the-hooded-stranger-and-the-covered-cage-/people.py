# The twenty people of the ten pull: real v6 sprites and splashes whose skill or race fits the cover; names, numbers and lines are Claude's examples. Writes mock/people.json and copies the art
import webp_open   # a finished picture may be WebP only
import json, os, sys, random
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); A = H + '/mock/art/'; S = H + '/raw/sheets/pub/s/'; ATH = sys.argv[1]; R = random.Random(7)
wp = lambda f: f[:-4] + '.webp' if os.path.exists(f[:-4] + '.webp') else f # the finished sets are WebP, their PNGs in the archive (D-1103 point 2644)
def picture(im, key): # the sheet is the splash on the left and the faces on a keyed panel on the right: the splash ends where the clear columns begin
    import numpy as np
    t = np.asarray(Image.open(key))[..., 3] < 30; x = next(x for x in range(500, im.width) if t[:, x:x + 6].mean() > .3); return (0, 0, x - 6, im.height)
P = {'recruit': [ # id, name, cover flair, star, level, skills, wage, line
 ('elf-woman--bow-4', 'Ilyra', 'elf', 3, 6, 'ranged 3 nature 2', 11, 'I walked here from the forest. It took nine days.'),
 ('westerner-man--athletics-5', 'Corvin', 'athletics', 2, 4, 'athletics 2 survival 1', 7, 'I can carry that. And that one too.'),
 ('northerner-woman--two-handed-heavy-4', 'Sigrun', 'northern', 2, 5, 'melee 2 leadership 2', 8, 'It is warm here. Do you always sweat this much?'),
 ('southerner-man--survival-4', 'Idris', 'survival', 2, 5, 'survival 2 nature 2', 8, 'I slept outside. There were many foxes.'),
 ('westerner-man--doctor-5', 'Anselm', 'doctor', 1, 3, 'doctor 1 alchemy 1', 5, 'Does anyone here have a cough?'),
 ('southerner-woman--dual-wield-2', 'Meera', 'melee', 4, 7, 'melee 4 negotiation 2', 14, 'I fight with two swords. I heard you are hiring.'),
 ('easterner-man--frost-3', 'Renji', 'magic', 3, 6, 'magic 3 lore 2', 11, 'It is too hot in here. Can you open a window?'),
 ('dragonkin-woman--intimidation-3', 'Vashti', 'dragonkin', 3, 6, 'intimidation 3 leadership 2', 11, 'People say I look angry. I am not angry.'),
 ('orc-woman--cooking-2', 'Gurda', 'cooking', 2, 5, 'cooking 2 mining 2', 8, 'Where is your kitchen? I want to see it first.'),
 ('wolfkin-man--roguery-4', 'Silvan', 'wolfkin', 5, 8, 'roguery 5 negotiation 3', 18, 'My salon burned down, so I need work.')],
 'captive': [
 ('southerner-man--thrall-melee-3', 'Jaro', 'melee', 3, 6, 'melee 3 athletics 2', 0, 'Give me my sword back.'),
 (ATH, 'Tavi', 'athletics', 2, 4, 'athletics 2 survival 1', 0, 'My legs are asleep. Let me out.'),
 ('westerner-woman--thrall-magic-2', 'Odile', 'magic', 4, 7, 'magic 4 lore 2', 0, 'You put five seals on it? I only needed one.'),
 ('southerner-man--thrall-cooking-4', 'Hamid', 'cooking', 2, 4, 'cooking 2 alchemy 1', 0, 'Who made the soup on the way here? It was bad.'),
 ('wolfkin-woman--thrall-survival-4', 'Runa', 'wolfkin', 3, 5, 'survival 3 ranged 2', 0, 'I could smell this place for two days.'),
 ('elf-man--thrall-lore-3', 'Faelor', 'elf', 2, 5, 'lore 2 magic 2', 0, 'I had forty books. Where are they?'),
 ('northerner-man--thrall-smithing-2', 'Radek', 'northern', 3, 5, 'smithing 3 roguery 2', 0, 'This lock is badly made.'),
 ('dragonkin-man--thrall-smithing-3', 'Azkar', 'dragonkin', 2, 5, 'smithing 2 melee 2', 0, 'The chain was hot. I did not mind it.'),
 ('southerner-woman--thrall-leadership-3', 'Amara', '', 4, 7, 'leadership 4 negotiation 2', 0, 'I want to talk to whoever is in charge.'),
 ('orc-woman--thrall-spirit-1', 'Zugra', '', 1, 4, 'spirit 1 mining 1', 0, 'I have not slept. The wheels squeak.')]}
out = {k: [dict(id=i, n=n, f=f, c=c, lv=lv, sk=[[a, a.replace('-', ' ').title(), int(b)] for a, b in zip(sk.split()[::2], sk.split()[1::2])], at=[R.randint(3, 7) for _ in range(5)], w=w, k=R.randint(1, 3), say=say) for i, n, f, c, lv, sk, w, say in L] for k, L in P.items()}
json.dump(out, open(H + '/mock/people.json', 'w'), indent=0)
for k, L in out.items():
    for u in L:
        for f in (0, 5 if k == 'captive' else 7): Image.open(f"{S}{u['id']}-{f}.webp").save(f"{A}{u['id']}-{f}.webp", quality=90, method=5)
        rg, sk = u['id'].split('--'); im = Image.open(f'/mnt/work/airaider-splash-v6/pics/{rg}/{sk}.png').convert('RGB'); im = im.crop(picture(im, wp(f'/mnt/work/airaider-splash-v6/keyed/{rg}/{sk}.png'))); print(u['n'], im.size, end='; '); w, h = im.size; c = min(w, h * 620 / 820); im.crop((int((w - c) / 2), 0, int((w + c) / 2), int(c * 820 / 620))).resize((682, 902), Image.LANCZOS).save(f"{A}{u['id']}-s.jpg", quality=84)
print({k: len(v) for k, v in out.items()})
