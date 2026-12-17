from pathlib import Path
import json,hashlib,shutil
here=Path(__file__).resolve().parent
queue=next(here.parent.glob('E-0548-*/raw/recovery-v2'))
initial=queue/'thrall-splashes-v4.json'
events=next(here.parent.glob('E-0553-*/prompts'))
# The actual prompts on the art machine may be uncommitted in the event author's clone.
if not (events/'N1606-4.txt').is_file():
    events=next((here.parents[2]/'1/experiments').glob('E-0553-*/prompts'))
style=next(line for line in (events/'N1606-4.txt').read_text().splitlines() if line.startswith('Style:'))
assert style in (here.parents[1]/'docs/design/scene-art.md').read_text()
scenes={
 'smith':('orc-woman/thrall-smithing-4', 'Forge light bounces from hammered copper onto her face and linen. Cool daylight through a high vent catches flecks of verdigris and the wet brick floor.'),
 'knife':('orc-woman/thrall-ranged-3', 'Dark fantasy. One shaft of cold light slices through the lamp smoke. The red flame warms her knuckles and the worn ivory. A small streak of dried blood marks the knife and two old drops stain the stone beneath it.'),
 'ferry':('southerner-man/thrall-spirit-5', 'The spectral oars cast ripples of blue light over his arms, wet iron and black slate. Distant amber lanterns vanish into the flooded tunnel.'),
}
for name,(id,lighting) in scenes.items():
    source=queue/'work/thrall'/id
    draft=here/'raw'/name
    assert json.loads((source/'prepared.json').read_text())['thrall_catalog_policy_sha256']==hashlib.sha256(initial.read_bytes()).hexdigest()
    prompt=(source/'splash-prompt.txt').read_text()
    lines=[s for s in prompt.splitlines() if not s.startswith(('Style:','Rendering:','Writing:'))]
    assert len(lines)==len(prompt.splitlines())-3 and lines[-1].startswith('Background:') and lines[-2].startswith('Setting:')
    lines[-2:-2]=[style]
    lines.insert(-1,lighting)
    new='\n'.join(lines)+'\n'
    assert '1024 × 1024' in new and '768 × 1024' in new and 'cel-shad' not in new
    assert all(line in new for line in prompt.splitlines() if not line.startswith(('Style:','Rendering:','Writing:')))
    print(name,len(prompt.split()),len(new.split()))
    draft.mkdir(exist_ok=False)
    for asset in ['spec.json','sheet-prompt.txt','template.png','concept.json']:
        shutil.copyfile(source/asset,draft/asset)
    (draft/'splash-prompt.txt').write_text(new)
    (draft/'source.json').write_text(json.dumps(dict(id=id,original=hashlib.sha256(prompt.encode()).hexdigest(),trial=hashlib.sha256(new.encode()).hexdigest()),indent=2))
