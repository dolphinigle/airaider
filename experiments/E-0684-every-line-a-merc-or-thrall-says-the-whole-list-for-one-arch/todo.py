"""lines.txt + counts.json -> the writing to-do in docs/design/archetypes.md, between its heading and "## Kind hearts"."""
import json,pathlib
H=pathlib.Path(__file__).resolve().parent; D=H.parents[1]/'docs/design/archetypes.md'; N=json.loads((H/'counts.json').read_text())
S=[]
for l in (H/'lines.txt').read_text().splitlines():
    if l.startswith('## '): p=[x.strip() for x in l[3:].split('|')]; S.append((p[0],p[1],p[2] if len(p)>2 else '',[])); continue
    if l and l[0]!='#': S[-1][3].append([x.strip() for x in l.split('|')])
import sys; sys.argv=sys.argv[:1]; import lines as L
MO=sum(len(x[1]) for g,x in L.M.items() if g not in('own','main','job','jobthrall'))+len(L.S['own'][1]); ALL=sum(L.wants(k) for v in L.SPEAK for k in L.keys(v)); f=lambda n:f'{n:,}'
A=json.loads((H.parents[1]/'tools/pools/archetypes.json').read_text()); ones=lambda g:f"{(l:=[k for k,a in A.items() if a['gender']==g]) and len(l)} for {'women' if g=='woman' else 'men'} ({', '.join(l)})"
o=f'''## The writing to-do: every line, for each archetype (D-1103 points 2769, 2778, 2781, 2783, 2801, 2875, 2881, 2893)

The designer: "for EVERY single dialogue in the game, to vary them based on archetype, for the offline version"; "we want to write everything". With the AI on, the AI writes them and is shown these as examples. **{MO} moments, {f(ALL)} lines in all for 196 voices, men and women apart.** **What there was in December is WRITTEN and ACCEPTED (point 2893): E-0684 `final/<archetype>.json`,** the lines the game takes. The answers to the envoys are written and accepted too (point 3722). The comments on somebody who retires or comes back are written (points 4222, 4245), in `final/` too; the designer has seen the pilot. **Written on 1 January 2027, in `final/` too, read by the designer only as a few samples:** twenty lines for what stands in the road (twelve for a thing or an animal, eight said to a person), and the comments in the year's special edition. **Written on 1 and 2 January 2027 (point 4339), in `final/` too, read by the designer as samples of twenty a group:** ten lines instead of three for the clicks, 22 quest moments, 12 week moments and the 36 enemies, and twenty for the shout as they leave; and the new ones of `more.txt`, which are not in the tables below: at a curio by skill (21 skills; a chance of 60% or more, under 60%, it worked, it went wrong; five each), a shout as they leave for each quest mod (54, three each), kind of land (14, five each) and location (360, one each), and two for each of the 40 buildings with jobs. The single bosses get none of their own (point 4423). How they were written: E-0684 `README.md`. A sample of every line in three voices: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ. This section is made by E-0684 `todo.py` from its `lines.txt`; change it there.

**Every line is split by gender (point 2801).** An archetype that can be a man or a woman has two whole sets, one written for him and one for her, with no line in both: what they do, comments, Prestige, quests, the paper, everything. They are the same kind of person with the same way of talking; what differs is what they think of, what they have lived, how they tease or complain, and a line may say "a man like me" or "your big sister" where it comes naturally. Never a cliché of men or women: in this world women fight, trade and lead, and men cook, sew and cry, and nobody remarks on it (point 2881). **Some archetypes are one gender only and have one set:** {ones('woman')}; {ones('man')}. Every other archetype, and every thrall disposition, has both. The person spoken of ({{n}}) and an enemy's leader still have no gender in the line.

**The keys**

- **Their own lines:** (archetype, skill or fighting style, gender). 17 work skills and 29 fighting styles; "Put to work" by the job's skill, 21.
- **Everything else:** (archetype, gender), **three lines a moment** (point 2875), more where said above (at a curio one that fits everything, twelve for a thing or an animal, eight for a person).
- **Thralls** say all of it too, Prestige included, except the moments marked "mercs". A captive says one line, when revealed (E-0756).

**Curios:** every archetype and gender has 20 general lines, 12 said at a thing or an animal and 8 said TO a person, and the one older line that fits all of them (point 2787). They name nothing that stands there. By the skill there are twenty more, five for each chance and each end (point 4339); these take the place of lines about each single curio (FT-140). Only the merc speaks, a curio never answers.

'''
def row(p,own):
    w='mercs' if p[5]=='-' else 'thralls' if p[3]=='-' else 'both'
    return f"| {p[0]} | {p[1] or ''} | {w} |"+(f' {p[2]} |' if own else '')
for k,t,d,r in S:
    own=k=='own'; o+=f"#### {t}\n\n"+(d+'.\n\n' if d and not own else '')
    if k in('foes','boss','lands'): o+=f"{len(r)}, both mercs and thralls: "+', '.join(p[0] for p in r)+'.\n\n'; continue
    o+='| Moment | When | Who |'+(' Lines a set |' if own else '')+'\n|---|---|---|'+('---|' if own else '')+'\n'+'\n'.join(row(p,own) for p in r)+'\n\n'
s=D.read_text(); i=s.index('## The writing to-do'); j=s.index('## Kind hearts'); D.write_text(s[:i]+o+s[j:]); print(MO,f(ALL))
