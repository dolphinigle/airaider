"""The four splashes whose prompt was at fault (the designer, 2026-12-25): the changed sentences, whole prompts to redraw2/prompts.  python3 -B check/fix4.py"""
import os
import redraw as W
P = '/mnt/work/airaider-splash/pages/redraw2/prompts'
X = {'northerner-man/two-handed-heavy-4': [("He stands proudly in a shower of thrown roses, giant flail over one shoulder, blowing a playful kiss with his eyes on the viewer.",
        "He stands proudly in a shower of thrown roses. His armoured left hand holds the giant flail's shaft over his left shoulder, his bare right hand blows a playful kiss, his eyes on the viewer.")],
     'easterner-woman/roguery-4': [("She leans across the card table, tilting up the dice cup and holding a flower card to her sly smile, eyes on the viewer.",
        "She sits sideways on the edge of the card table, legs crossed. One hand tilts up the dice cup beside her, the other holds a flower card to her sly smile, eyes on the viewer.")],
     'catkin-woman/bow-4': [("Dynamic action shot: She lies on her belly along a branch, lazily loosing one arrow from her horn bow, sleepy smile, eyes on the viewer.",
        "Dynamic action shot: She lies on her belly along a thick branch, both legs stretched out straight behind her on the branch, ankles crossed, lazily loosing one arrow from her horn bow, sleepy smile, eyes on the viewer.")],
     'catkin-man/spirit-unorthodox-3': [("a furry anthro white tiger: snow-white fur with barely visible silver stripes, long pale cream muzzle, white chest and belly, waist-long white hair with belled braids, one blue and one gold eye;",
        "a furry anthro white tiger with a real tiger's head: a broad, heavy muzzle with a pink animal nose and white whiskers juts out well in front of his eyes, thick fluffy cheek ruffs, one blue and one gold eye, waist-long white hair with belled braids. Thick, shaggy snow-white fur with bold slate-grey tiger stripes covers his whole body, the face, chest, belly, arms and legs included, with big furry clawed paws;"),
        ("crossed over his bare chest", "crossed over his furry chest"), ("ochre bell anklets, bare feet", "ochre bell anklets, bare paws")]}
for i, L in X.items():
    t = open(f'{W.R}/splash/prompts/{i}.txt').read()
    for a, b in L: assert t.count(a) == 1, (i, a); t = t.replace(a, b)
    os.makedirs(os.path.dirname(f'{P}/{i}'), exist_ok=True); open(f'{P}/{i}.txt', 'w').write(t); print('ok', i)
