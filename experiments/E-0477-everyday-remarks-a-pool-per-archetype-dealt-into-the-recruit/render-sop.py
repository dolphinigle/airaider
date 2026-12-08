# E-0477: renders docs/design/samples.md (the samples SOP) into the tabbed artifact page docs/design/samples.artifact.html, one tab per
# "## " section, so the repo page stays the source. Run: python3 render-sop.py
import html, re, pathlib, markdown
ROOT = pathlib.Path(__file__).resolve().parents[2]
md = (ROOT / 'docs/design/samples.md').read_text()
title_line, rest = md.split('\n', 1)
head, *secs = re.split(r'(?m)^## ', rest)
conv = lambda t: markdown.markdown(t, extensions=['tables', 'sane_lists'])
tabs = []
for s in secs:
    name, body = s.split('\n', 1)
    slug = ['why', 'rules', 'writing', 'prompts', 'adding', 'measuring', 'registry', 'order'][len(tabs)] if len(tabs) < 8 else f's{len(tabs)}'
    short = re.sub(r'^\d+\.\s*', '', name).split(':')[0]
    tabs.append((slug, short, name, conv(body)))
status = lambda h: h.replace('✅', '<b class="st ok">✅</b>').replace('🟡', '<b class="st mid">🟡</b>').replace('❌', '<b class="st bad">❌</b>')
nav = ''.join(f'<a href="#{s}" data-t="{s}">{html.escape(sh)}</a>' for s, sh, _, _ in tabs)
panes = ''.join(f'<section id="p-{s}" data-p="{s}"><h2>{html.escape(n)}</h2>{status(b)}</section>' for s, _, n, b in tabs)
page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Samples SOP</title>
<meta name="claude:search" content="The standing procedure for the example lines a fantasy mercenary game gives its AI: why single examples get copied, the rules for dealt sample pools that double as the offline text, how to write and review a pool, how prompts show samples, and a registry of every AI-written field with its pool status and a proposal. A tabbed style guide with tables.">
<style>
/* VOICE: a studio's house style guide, calm and exact.
   IDEA: a writer's bible, one ruled tab per chapter, like a binder's index tabs.
   PICTURE: the status registry: green, amber and red marks down each table.
   COLOUR and TYPE: parchment white and deep ink, one oxblood accent; Fraunces titles, Source Sans 3 body.
   LAYOUT: title band, a row of tabs, one chapter at a time, tables full width. */
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Source+Sans+3:wght@400;600&display=swap');
:root{{color-scheme:light dark;--bg:light-dark(#fbf8f1,#16130f);--ink:light-dark(#1d1a16,#ece5d8);--mut:light-dark(#6b6357,#a59c8c);--line:light-dark(#e3dccd,#3a342b);--acc:light-dark(#8c2f2a,#e0837a);--zone:light-dark(#f2ecdf,#211d17)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.6 'Source Sans 3',system-ui,sans-serif;overflow-x:clip}}
header{{padding:clamp(24px,4vw,52px) max(5vw,16px) 18px;border-bottom:1px solid var(--line)}}
h1{{font:600 clamp(28px,4.4vw,46px)/1.08 Fraunces,Georgia,serif;margin:0 0 10px;text-wrap:balance;max-width:24ch}}
header p{{margin:0;color:var(--mut);max-width:78ch}}
nav{{display:flex;gap:4px;overflow-x:auto;padding:0 max(5vw,16px);border-bottom:1px solid var(--line);background:var(--zone);position:sticky;top:0;z-index:2}}
nav a{{flex:none;padding:12px 14px;color:var(--mut);text-decoration:none;font-weight:600;border-bottom:3px solid transparent;min-height:44px}}
nav a[aria-current=true]{{color:var(--ink);border-bottom-color:var(--acc)}}
nav a:focus-visible{{outline:2px solid var(--acc);outline-offset:-2px}}
main{{padding:clamp(20px,3vw,40px) max(5vw,16px) 64px;max-width:1240px}}
section{{display:none}}section.on{{display:block}}
h2{{font:600 clamp(24px,3vw,34px)/1.1 Fraunces,Georgia,serif;margin:0 0 18px}}
h3{{font:600 20px/1.2 Fraunces,Georgia,serif;margin:30px 0 10px}}
p,li{{max-width:80ch}}
a{{color:var(--acc)}}
code{{font-size:.9em;background:var(--zone);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}}
.tw{{overflow-x:auto;margin:12px 0 22px}}
table{{border-collapse:collapse;width:100%;font-size:15px}}
th,td{{text-align:left;vertical-align:top;padding:9px 10px;border-bottom:1px solid var(--line)}}
th{{font-weight:600;color:var(--mut);background:var(--zone)}}
.st{{font-weight:400}}
.intro{{background:var(--zone);border-left:3px solid var(--acc);padding:12px 16px;margin:0 0 6px;font-size:15px;color:var(--mut)}}
@media(max-width:600px){{table{{font-size:13px}}th,td{{padding:7px 6px}}}}
</style></head><body>
<header><h1>Samples: how the game's AI examples are written, shown and checked</h1>{conv(head.strip().split(chr(10)+chr(10))[0])}</header>
<nav aria-label="Chapters">{nav}</nav>
<main><div class="intro">{conv(chr(10).join(head.strip().split(chr(10)+chr(10))[1:2]))}</div>{panes}</main>
<script>{{
const ps=[...document.querySelectorAll('section')],ls=[...document.querySelectorAll('nav a')];
document.querySelectorAll('main table').forEach(t=>{{const w=document.createElement('div');w.className='tw';t.replaceWith(w);w.append(t)}});
const show=()=>{{const h=location.hash.slice(1),id=ps.some(p=>p.dataset.p===h)?h:ps[0].dataset.p;ps.forEach(p=>p.classList.toggle('on',p.dataset.p===id));ls.forEach(a=>a.setAttribute('aria-current',a.dataset.t===id))}};
addEventListener('hashchange',show);show();
}}</script></body></html>'''
(ROOT / 'docs/design/samples.artifact.html').write_text(page)
print(len(page), [t[0] for t in tabs])
