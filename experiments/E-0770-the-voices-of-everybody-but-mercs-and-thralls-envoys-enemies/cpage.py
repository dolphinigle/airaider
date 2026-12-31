"""Point 4116's demo page: wordless cries, Gemini beside library recordings -> raw/epage/index.html"""
import base64, subprocess, pathlib, glob
H = pathlib.Path(__file__).resolve().parent; T = H/'raw/mp3'; G = H.parents[1]/'v6/apps/game/sound/audio'
import numpy as np; z = np.load(glob.glob(str(H.parent/'E-0758-*'))[0] + '/raw/ears/index.npz')['k'].tolist()
def lib(s): r = [p for p in z if s in p]; assert r, s; return r[0]
ROWS = [('Orc', 'orc', [G/'v6-voice-brute-cry-1.ogg', lib('troll_monster_growl_long_05')]), ('Goblin', 'goblin', [G/'v6-voice-imp-cry-1.ogg', lib('ScreechMonster_Roar_34')]),
        ('Demon', 'demon', [G/'v6-voice-demon-cry-1.ogg', lib('Creature Roar 13.M')]), ('Human soldier', 'soldier', [lib('Male Warrior 2 Scream, Battle, War, Cry, Fight, Shout 3'), lib('Boxer Level Up 1')])]
def snd(p, n):
    m = T/f'cry_{n}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:3.2,loudnorm=I=-16:TP=-1.5,afade=t=out:st=2.9:d=0.3', '-ar', '32000', '-ac', '1', '-b:a', '64k', str(m)], check=True)
    d = m.stat().st_size/8000; print(n, round(d, 1), pathlib.Path(p).name); return 'data:audio/mpeg;base64,' + base64.b64encode(m.read_bytes()).decode()
b = lambda p, n, t: f'<button data-s="{snd(p, n)}">{t}</button>'
rows = ''.join(f'<section><h2>{t}</h2><div><h3>Gemini</h3>{b(H/f"raw/cries/{k}-1.wav", k+"-g1", "Cry 1")}{b(H/f"raw/cries/{k}-2.wav", k+"-g2", "Cry 2")}</div><div><h3>Sound effect</h3>{b(L[0], k+"-s1", "Cry 1")}{b(L[1], k+"-s2", "Cry 2")}</div></section>' for t, k, L in ROWS)
(H/'raw/epage/index.html').write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Enemy voices</title>
<meta name="claude:search" content="Wordless battle cries for four enemies of Fort Misfits: made by Gemini beside recorded sound effects, to choose between the two.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#17100f);--ink:light-dark(#1d1212,#f3e9e4);--line:light-dark(#e3d5d2,#46312e);--red:#8c1c24;--gold:#f2b632}}:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:18px/1.45 Calibri,Carlito,sans-serif}}header{{background:var(--red);color:#fff}}header,main{{padding:28px max(5vw,16px)}}header>*,main>*{{max-width:820px;margin-inline:auto}}h1{{font-size:clamp(30px,5vw,44px);line-height:1.1;margin-block:0 8px}}p{{margin-block:0}}
section{{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:12px 20px;align-items:end;padding:18px 0;border-bottom:1px solid var(--line)}}h2{{margin:0;font-size:24px;align-self:center}}h3{{margin:0 0 6px;font-size:16px;font-weight:400}}
button{{font:inherit;min-height:44px;padding:6px 16px;margin:0 8px 8px 0;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:6px;cursor:pointer}}button:hover,button.on{{background:var(--gold);color:#1d1212}}button:focus-visible{{outline:3px solid var(--gold)}}
@media(max-width:620px){{section{{grid-template-columns:1fr 1fr}}h2{{grid-column:1/-1}}}}</style></head><body>
<header><h1>Enemy cries without words</h1><p>Gemini or recorded sound effects? Two of each, for four enemies.</p></header><main>{rows}</main>
<script>{{const a=new Audio();let on;const off=()=>{{on?.classList.remove('on');on=null}};a.onended=off;document.querySelectorAll('button').forEach(b=>b.onclick=()=>{{const s=on===b;a.pause();off();if(s)return;a.src=b.dataset.s;on=b;b.classList.add('on');a.play().catch(off)}})}}</script></body></html>''')
