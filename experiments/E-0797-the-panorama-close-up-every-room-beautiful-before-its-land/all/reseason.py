"""python3 reseason.py LAND SEASON...: a land's standing things (w-*) from the accepted summer sheets, painted again in the season, where the season's own sheets were spoilt (water painted into the Marsh's reeds in spring, purple in its autumn crowns).
All seasons share one list of cut-outs, so the sheets fit as they are. Writes ask/ and prompts/ and panorama-all/reseason-todo.txt for drawlist.sh; the old drawings go to raw/old. join.py OWN then keeps their colours."""
import os,sys; from PIL import Image; import join
D=join.DATA; NAME={'autumn':'late autumn','spring':'early spring'}
W={('marsh','spring'):'The crowns are thinner and airy, of small fresh light yellow-green young leaves with the twigs showing through, two or three of the small trees in soft white blossom; the hanging moss is pale grey-green; the mossy ground is fresh green with small yellow marsh marigolds and white flowers in place of the pink ones. The reeds are young: fresh light green shoots, shorter than in summer, between a few thin straw-coloured stalks of last year.',
('marsh','autumn'):'The crowns have turned ochre, rust and golden brown with some olive left, and are half bare, with the twigs showing; the hanging moss is pale grey; the moss on the ground is olive brown with small pale mushrooms in place of the flowers. The reeds are dry and straw-coloured to brown, some bent over, with brown cattails.'}
l=sys.argv[1]; todo=[]
for s in sys.argv[2:]:
    o=f'{D}{l}-{s}/'; os.makedirs(o+'raw/old',exist_ok=True)
    for n in sorted({p['sheet'] for p in __import__('json').load(open(o+'pieces.json')) if p['kind']=='w'}):
        k=f'w-{n}'
        for e in('.png','.webp'):
            os.path.exists(o+f'ask/{k}{e}') and os.replace(o+f'ask/{k}{e}',o+f'raw/old/ask-{k}{e}'); os.path.exists(o+f'raw/pics/{k}{e}') and os.replace(o+f'raw/pics/{k}{e}',o+f'raw/old/{k}{e}')
        Image.open(join.pic(f'{D}{l}-summer/raw/pics/{k}')).convert('RGB').save(o+f'ask/{k}.png')
        open(o+f'prompts/{k}.txt','w').write(f"""The attached picture is a finished sheet of separate pieces of our own painting, trees, islands, reeds and rocks of an eerie marsh of our own side-on fantasy game, in summer, on flat magenta. Paint the very same sheet again in {NAME[s]}, the same size.

The season shows in the PLANTS: each piece stays exactly where it is on the sheet, as large as it is, with the same trunk, the same roots, the same outline and the same foot line, but its leaves, reeds and flowers are redrawn for the season, not just tinted. {W[l,s]}

Everything else stays as it is, line for line: trunks, roots, rocks, the strip of dark water at the foot of the reeds, no more water than there is now. Every piece stays free on all sides, with flat magenta between it and the next, and between its branches and reeds. Each piece has clean natural edges: no light rim, no dark outline, no violet or pink in it.

Same calm painted way, clear simple shapes, soft contrast, even daylight: crowns are masses of small soft clumps. No text, no colour samples. Flat magenta everywhere else. Add nothing else."""); todo.append(f'{l}-{s} {k}')
open(D+'reseason-todo.txt','w').write('\n'.join(todo)+'\n'); print(len(todo),'pictures')
