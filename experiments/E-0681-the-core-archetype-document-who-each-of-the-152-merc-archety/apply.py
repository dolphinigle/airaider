"""Puts a reader's changes into docs/design/archetypes.md. Usage: apply.py review.md  (blocks "### name", lines 'Who -> text', 'A win -> "line" (why)')"""
import re,sys,pathlib
D=pathlib.Path(__file__).resolve().parents[2]/'docs/design/archetypes.md'; s=D.read_text(); n=0; bad=[]
if sys.argv[1]=='--proposed': # the document's own list, once the designer has said yes (delete the rows refused first)
    import tempfile
    i=s.index('## Proposed changes'); rows=[[x.strip() for x in l.strip('| ').split(' | ')] for l in s[i:].splitlines() if re.match(r'\| (?!Entry)',l)]; s=s[:i].rstrip()+'\n'
    t=tempfile.NamedTemporaryFile('w',delete=False); t.write(''.join(f"### {a.replace('thrall: ','')}\n"+(f'{b} -> {c}\n' if b in('Who','Talks','Apart from') else f'{b} -> "{c}"\n') for a,b,c,_ in rows)); t.close(); sys.argv[1]=t.name
for b in re.split(r'^### ',open(sys.argv[1]).read(),flags=re.M)[1:]:
    name=b.split('\n',1)[0].strip().strip('*'); m=re.search(r'^### '+re.escape(name)+r'(?: \([^)]+ only\))?\n[\s\S]*?(?=^##|\Z)',s,re.M)
    if not m: bad.append('no entry '+name); continue
    e=o=m[0]
    for l in b.splitlines()[1:]:
        k=re.match(r'[-*\s]*\**([A-Z][A-Za-z ]+?)\**\s*->\s*(.+)$',l)
        if not k: continue
        f,v=k[1],k[2].strip()
        if f in('Who','Talks','Apart from'):
            v=re.sub(r' \((?:the |a |it |this |not )[^)]*\)$','',v)
            if re.search(rf'^\*\*{f}:\*\* ',e,re.M): e=re.sub(rf'^\*\*{f}:\*\* .*$',lambda _:f'**{f}:** {v}',e,flags=re.M)
            elif f=='Apart from': e=e.rstrip('\n')+f'\n\n**Apart from:** {v}\n\n'
            else: bad.append(name+' '+f)
        else:
            q=re.match(r'"(.+)"(?:\s*\(.*\))?\s*$',v)
            if not q or not re.search(rf'^- {f}: ',e,re.M): bad.append(f'{name} / {f}: {v[:60]}'); continue
            e=re.sub(rf'^- {f}: .*$',lambda _:f'- {f}: "{q[1]}"',e,flags=re.M)
        n+=1
    s=s.replace(o,e,1)
D.write_text(s); print(n,'changes; not applied:',bad)
