from pathlib import Path
p=next(Path('..').glob('E-0589-*/prompts/05T.txt')).read_text()
p=p.replace('four portraits of the same man','four cutout portraits of the same man').replace('each FILLING the entire square it occupies','each tightly framed in its square').replace(' Only the background behind the four portraits is transparent (real alpha). The entire painted scene on the left stays fully opaque to every edge.','')
p=p.rstrip()+'\nBackground: The painted scene fills the left panel and stays fully opaque. In the right column, leave the space around each portrait fully transparent (PNG alpha 0). No painted checkerboard.\n'
Path('05A.txt').write_text(p)
for unit in ['01','05']:
    p=next(Path('..').glob(f'E-0589-*/prompts/{unit}T.txt')).read_text()
    p=p.replace('anime game splash','transparent PNG game asset sheet').replace('four portraits of the same man','four isolated cutout portraits of the same man').replace('each FILLING the entire square it occupies','each tightly framed in its square').replace(' Only the background behind the four portraits is transparent (real alpha). The entire painted scene on the left stays fully opaque to every edge.','')
    p=p.rstrip()+'\nBackground: Transparent canvas. Leave clear space (alpha 0) around each head and shoulders. Only the rectangular illustration on the left has a painted background.\n'
    Path(unit+'B.txt').write_text(p)
