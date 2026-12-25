"""The page of the paper screens: working screens in tabs -> raw/page/. Usage: page.py [stays week goods steps], after mock/people.py and mock/week.py"""
import glob, os, re, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.realpath(H + '/raw') + '/page'; os.makedirs(O, exist_ok=True); on = sys.argv[1:] or ['select', 'weekart', 'week', 'stays', 'goods', 'steps']
for f in os.listdir(O): os.remove(f'{O}/{f}')
from PIL import Image
Image.open(f'{H}/raw/pics/dr-b3.png').convert('RGB').save(f'{O}/week-b3.jpg', quality=93)
for k in ('quest', 'relic1', 'relic2'): Image.open(f'{H}/raw/pics/sel-{k}.png').save(f'{O}/sel-{k}.jpg', quality=93)
T = dict(select=('Choosing people', [('sel-quest.jpg', 'Who to send on the quest'), ('sel-relic1.jpg', 'Relics: who gets it'), ('sel-relic2.jpg', 'Relics: a person picked')]), weekart=('End of the week, drawn', [('week-b3.jpg', 'Accepted')]), stays=('Who stays', [('stays.html', 'Forty waiting'), ('stays.html#captive', 'A captive'), ('stays.html#marked', 'Some marked to leave'), ('stays.html#full', 'No bed or pen free')]), week=('End of the week, working', [('week.html#merc,many', 'A paper for each subject'), ('week.html#thrall,many', 'A company with thralls')]), goods=('Goods list', [('goods.html', 'Everything'), ('goods.html#hidden', 'Locked goods hidden')]), steps=('Small Prestige step', [('step.html#all', 'The twenty papers, one for each tier. Click one'), ('step.html#1', 'In play: Take goes on to the next tier'), ('step.html#14-two', 'Two steps in one week')]))
for f in glob.glob(H + '/mock/play/*'):
    if os.path.isfile(f): shutil.copy(f, O)
css = re.search(r'<style>(.*?)</style>', open(glob.glob(H + '/../E-0662*/page2.py')[0]).read(), re.S)[1]
fr = lambda u, c: f'<figure><figcaption>{c}<button data-full aria-label="Full screen: {c}">Full screen</button></figcaption><iframe data-src="{u}" title="{c}" allowfullscreen></iframe></figure>' if not u.endswith('.jpg') else f'<figure><figcaption>{c}<button data-full aria-label="Full screen: {c}">Full screen</button></figcaption><img src="{u}" alt="{c}" style="display:block;width:100%"></figure>'
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>On paper</title>
<meta name="claude:search" content="Working screens of a fantasy mercenary company game redone on light paper: choosing which newcomers stay, the end of the week, the list of all goods, and a small Prestige step. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>''' + css + '''</style></head><body><main><nav role="tablist">''' + ''.join(f'<button role="tab" data-t="{k}">{T[k][0]}</button>' for k in on) + '</nav>' + ''.join(f'<section id="s-{k}" hidden>{"".join(fr(*x) for x in T[k][1])}</section>' for k in on) + '''</main><script>
{ const all = q => document.querySelectorAll(q), tab = t => { if (!document.getElementById('s-' + t)) t = '%s'; all('section').forEach(s => { s.hidden = s.id !== 's-' + t; s.querySelectorAll('iframe').forEach(f => { if (s.hidden) f.removeAttribute('src'); else { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { f.src = f.dataset.src; o.disconnect(); } }, { rootMargin: '200px' }); if (!f.src) o.observe(f); } }); }); all('[data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); };
all('[data-t]').forEach(b => b.onclick = () => { location.hash = b.dataset.t; }); addEventListener('hashchange', () => tab(location.hash.slice(1))); tab(location.hash.slice(1));
all('[data-full]').forEach(b => b.onclick = () => { b.closest('figure').querySelector('iframe,img').requestFullscreen?.().catch(() => {}); }); }
</script></body></html>''' % on[0])
n = [f'{O}/{f}' for f in os.listdir(O)]; print(sorted(os.listdir(O)), sum(map(os.path.getsize, n)) // 1e6, 'MB')
