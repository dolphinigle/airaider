"""lines.txt + counts.json -> the writing to-do in docs/design/archetypes.md, between its heading and "## Kind hearts"."""
import json,pathlib
H=pathlib.Path(__file__).resolve().parent; D=H.parents[1]/'docs/design/archetypes.md'; N=json.loads((H/'counts.json').read_text())
S=[]
for l in (H/'lines.txt').read_text().splitlines():
    if l.startswith('## '): p=[x.strip() for x in l[3:].split('|')]; S.append((p[0],p[1],p[2] if len(p)>2 else '',[])); continue
    if l and l[0]!='#': S[-1][3].append([x.strip() for x in l.split('|')])
nc=N['all'][0]-(N['archetypes']+N['thralls'])*N['opt'][0]; one=2*N['ownM']+sum(v[0] for v in N['com'].values()); f=lambda n:f'{n:,}'
o=f'''## The writing to-do: every line, for each archetype (D-1103 points 2769, 2778, 2781, 2783)

The designer: "for EVERY single dialogue in the game, to vary them based on archetype, for the offline version"; "we want to write everything". With the AI on, the AI writes them and is shown these as examples. **{N['moments']} moments, {f(one)} lines for an archetype, about {f(round(nc,-3))} in all, curios not counted.** How they are written, and where it stands: E-0684 `BRIEF.md`. A sample of every line in three voices: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ. This section is made by E-0684 `todo.py` from its `lines.txt`; change it there.

**The keys**

- **Their own lines:** (archetype, skill or fighting style, gender). 17 work skills and 29 fighting styles; "Put to work" by the job's skill, 21. An archetype for one gender has one set.
- **Everything else:** (archetype) alone, **five lines a moment** (one at a curio), for any gender of the speaker.
- **Thralls** say all of it too, Prestige included, except the moments marked "mercs". The two gagged dispositions only muffle and share one small set. Captives say nothing.

**Curios:** for now one line an archetype, said at every curio (point 2787). **It is a placeholder**: lines about each curio replace it later (FT-140). Only the merc speaks, a curio never answers.

'''
def row(p,own):
    w='mercs' if p[5]=='-' else 'thralls' if p[3]=='-' else 'both'
    return f"| {p[0]} | {p[1] or ''} | {w} |"+(f' {p[2]} |' if own else '')
for k,t,d,r in S:
    own=k=='own'; o+=f"#### {t}\n\n"+(d+'.\n\n' if d and not own else '')
    if k in('foes','boss','lands'): o+=f"{len(r)}, both mercs and thralls: "+', '.join(p[0] for p in r)+'.\n\n'; continue
    o+='| Moment | When | Who |'+(' Lines a set |' if own else '')+'\n|---|---|---|'+('---|' if own else '')+'\n'+'\n'.join(row(p,own) for p in r)+'\n\n'
s=D.read_text(); i=s.index('## The writing to-do'); j=s.index('## Kind hearts'); D.write_text(s[:i]+o+s[j:]); print(f(one),f(nc))
