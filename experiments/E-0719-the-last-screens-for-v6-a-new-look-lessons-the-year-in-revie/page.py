"""The page of the last screens: python3 page.py <out folder>; one tab a picture, newest version of each"""
import os, sys, re, glob, html as H_; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
T = [('look', 'New look', [
       ('look-1', 'Change the look', 'Opened from the merc’s page. Change any line, or let the AI think of new ones. The portrait and the figures are made separately, or both at once with Surprise me. Each button says what it costs in AI credits.'),
       ('look-2', 'Old or new', 'When the new art is ready, old and new stand side by side with their figures, and one is kept.')]),
     ('lesson', 'Lesson', [
       ('lesson-1', 'Set it up', 'Opened from the merc’s page: the skill, the teacher, how far. The bar ends where the teacher’s own level ends.'),
       ('lesson-2', 'It runs', 'The Training Hall while a lesson runs: teacher and pupil at it on the floor, the progress over the pupil’s head.'),
       ('lesson-3', 'It ends', 'A printed sheet at the end of the week, like the one for a finished building.')]),
     ('year', 'Year in review', [('year-1', 'Year in review', 'A special edition when the year turns: the greatest moment large, four others along the year, the year in numbers, the Merc of the Year.')]),
     ('calendar', 'Calendar', [('calendar-1', 'Calendar', 'The whole year: past weeks keep a small picture of what happened, coming weeks show what is known.')]),
     ('credit', 'AI credit', [
       ('credit-1', 'What is left', 'A press on the ink bottle in the top bar: what is left, what this week used, and a switch for each kind.'),
       ('credit-2', 'Buying', 'Three sizes at the same rate, paid through Steam.'),
       ('credit-3', 'Run out', 'The game goes on without AI, or the player gets more.')])]
def new(k):
    f = glob.glob(f'{H}/raw/pics/{k}*.png'); b = k.rsplit('-', 1)
    f = [x for x in f if re.fullmatch(re.escape(k) + r'(v\d+)?\.png', os.path.basename(x))]
    return max(f, key=lambda x: int((re.search(r'v(\d+)\.png', x) or [0, 1])[1])) if f else None
nav, sec, i = '', '', 0
for g, gt, L in T:
    L = [l for l in L if new(l[0])]
    if not L: continue
    nav += f'<span>{gt if len(L) > 1 else ""}</span>' if len(L) > 1 else ''
    for k, t, d in L:
        Image.open(new(k)).convert('RGB').save(f'{O}/{k}.jpg', quality=93, subsampling=0); print(k, os.path.basename(new(k)))
        nav += f'<button data-t="{i}">{t}</button>'; sec += f'<section><p>{d}</p><img src="{k}.jpg" alt="{gt}: {t}"></section>'; i += 1
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The last screens</title>
<meta name="claude:search" content="Fort Misfits, a fantasy management game: painted concept pictures of the last screens, changing a mercenary's look, lessons, the year in review, the calendar and AI credits.">
<style>body{margin:0;background:#1d1611;color:#f3e7cf;font:17px/1.45 system-ui,sans-serif}nav{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:10px 12px}nav span{color:#cdb992;margin:0 2px 0 10px}nav span:first-child{margin-left:0}button{font:inherit;color:inherit;background:#33271e;border:1px solid #5b4632;border-radius:8px;padding:7px 13px;cursor:pointer}button:focus-visible{outline:3px solid #fff;outline-offset:2px}button[aria-pressed=true]{background:#f0b94a;color:#20160e}p{margin:0;padding:0 14px 10px;max-width:85ch}img{display:block;margin:auto;max-width:100%;max-height:calc(100vh - 120px)}[hidden]{display:none}</style></head><body><nav>''' + nav + '</nav>' + sec + '''<script>const S=[...document.querySelectorAll('section')],B=[...document.querySelectorAll('button')];const go=n=>{S.forEach((s,i)=>s.hidden=i!==n);B.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))};B.forEach((b,i)=>b.onclick=()=>go(i));addEventListener('keydown',e=>{const n=B.findIndex(b=>b.getAttribute('aria-pressed')==='true');if(e.key==='ArrowRight')go(Math.min(n+1,S.length-1));if(e.key==='ArrowLeft')go(Math.max(n-1,0))});go(0)</script></body></html>''')
