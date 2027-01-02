"""python3 reseason.py LAND SEASON...: a land's standing things (w-*, and the Waterside's large b*) from the accepted summer sheets, painted again in the season, where the season's own sheets were spoilt (water painted into the Marsh's reeds in spring, purple in its autumn crowns; the Waterside's right cliff in two halves, sky between its bare twigs).
All seasons share one list of cut-outs, so the sheets fit as they are. Writes ask/ and prompts/ and panorama-all/reseason-todo.txt for drawlist.sh; the old drawings go to raw/old. join.py OWN then keeps their colours."""
import os,sys,json,glob; from PIL import Image; import join
D=join.DATA; NAME={'autumn':'late autumn','winter':'winter','spring':'early spring'}
KINDS={'waterside':'wb','wasteland':'cd'}   # the Wasteland's spring: its front slopes, where the ruins had been filled with bare rock
ABOUT={'wasteland':('piece of our own painting, the far landscape: a dead land with a ruined stone city','every ruin, arch, tower, window, rock, slope, crack in the ground and path, in the very same greys','it is a wide country seen from far away, so moss is a soft thin film of colour and no single leaf can be told apart'),
'marsh':('separate pieces of our own painting, trees, islands, reeds and rocks of an eerie marsh','trunks, roots, rocks, the strip of dark water at the foot of the reeds, no more water than there is now','crowns are masses of small soft clumps'),
'waterside':('pieces of our own painting of a bright sea coast: white cliffs and islands with woods on top, palms, beach and meadow','every cliff, rock, cave and arch, the sand, the foam at the foot of the rocks, the palm trunks','woods are masses of small soft clumps')}
W={('wasteland','spring'):'The only plant is the moss on the ruins and rocks: now it is young and thin, a fresh light yellow-green, in smaller patches than in summer, with the bare stone showing between them, and here and there a faint dusting of tiny white blossom in it.',
('waterside','autumn'):'The woods on the cliffs and islands have turned golden, orange and russet, with some green left; the meadows are olive gold with a few low russet plants, the white flowers gone. Palms stay green, with one or two dry brown fronds.',
('waterside','winter'):'It is a mild winter without any snow or frost. The woods on the cliffs and islands are bare: low soft masses of fine grey-brown twigs, with some dark evergreen bushes between them; nothing blue between the twigs. The meadows are flat withered straw-coloured and dull green grass, the flowers gone. Palms keep dull green fronds with some dry brown ones.',
('waterside','spring'):'The woods on the cliffs and islands are fresh light yellow-green, with single trees in white blossom; the meadows are fresh light green with tiny yellow and white flowers. Palms are fresh green.',
('marsh','spring'):'The crowns are thinner and airy, of small fresh light yellow-green young leaves with the twigs showing through, two or three of the small trees in soft white blossom; the hanging moss is pale grey-green; the mossy ground is fresh green with small yellow marsh marigolds and white flowers in place of the pink ones. The reeds are young: fresh light green shoots, shorter than in summer, between a few thin straw-coloured stalks of last year.',
('marsh','autumn'):'The crowns have turned ochre, rust and golden brown with some olive left, and are half bare, with the twigs showing; the hanging moss is pale grey; the moss on the ground is olive brown with small pale mushrooms in place of the flowers. The reeds are dry and straw-coloured to brown, some bent over, with brown cattails.'}
l=sys.argv[1]; todo=[]
for s in sys.argv[2:]:
    o=f'{D}{l}-{s}/'; os.makedirs(o+'raw/old',exist_ok=True)
    for k in sorted(k for k in {f"w-{p['sheet']}" if p['kind']=='w' else p['id'] for p in json.load(open(o+'pieces.json')) if p['kind'][0] in KINDS.get(l,'w')} if join.pic(f'{D}{l}-summer/raw/pics/{k}')):
        for e in('.png','.webp'):
            os.path.exists(o+f'ask/{k}{e}') and not glob.glob(o+f'raw/old/ask-{k}.*') and os.replace(o+f'ask/{k}{e}',o+f'raw/old/ask-{k}{e}'); os.path.exists(o+f'raw/pics/{k}{e}') and os.replace(o+f'raw/pics/{k}{e}',o+f'raw/old/{k}{e}')
        Image.open(join.pic(f'{D}{l}-summer/raw/pics/{k}')).convert('RGB').save(o+f'ask/{k}.png')
        open(o+f'prompts/{k}.txt','w').write(f"""The attached picture is a finished picture of {ABOUT[l][0]} of our own side-on fantasy game, in summer, on flat magenta. Paint the very same picture again in {NAME[s]}, the same size.

The season shows in the PLANTS: each piece stays exactly where it is, as large as it is, with the same trunk, the same roots, the same outline and the same foot line, but its leaves, reeds and flowers are redrawn for the season, not just tinted. {W[l,s]}

Everything else stays as it is, line for line: {ABOUT[l][1]}. What is cut off by the picture's edge stays cut off there. Every piece stays free on all sides, with flat magenta between it and the next, and between its branches and leaves. Each piece has clean natural edges: no light rim, no dark outline, no violet or pink in it.

Same calm painted way, clear simple shapes, soft contrast, even daylight: {ABOUT[l][2]}. No text, no colour samples. Flat magenta everywhere else. Add nothing else."""); todo.append(f'{l}-{s} {k}')
open(D+'reseason-todo.txt','w').write('\n'.join(todo)+'\n'); print(len(todo),'pictures')
