# E-0605 composite (pts 1859, 1860): from each final prompt, write the fort-on-transparency prompt and the landscape prompt.
# The fort: the land paragraph becomes a transparency paragraph (nothing painted through any window or opening), the background line transparent.
# The landscape: the same land, season and style, alone, horizon at the vertical middle, a road from the bottom centre.
import sys, re, os
os.makedirs('prompts/comp', exist_ok=True)
SEASON = {1: 'Spring, a fresh clear morning: blossom on the trees, the fields bright green, soft gold light from the left.',
          2: 'High summer, clear late-afternoon golden hour: hay in the fields, the sky deep blue overhead and warm gold at the horizon.',
          3: 'Autumn, a bright clear afternoon: the woods rust and gold, a few leaves blowing, long warm shadows.',
          4: 'Winter, a bright cold afternoon with a few snowflakes: snow on the fields and the trees, the sky pale blue.'}
for cid in sys.argv[1:]:
    t = int(cid[-1])
    paras = open(f'prompts/final/{cid}.txt').read().strip().split('\n\n')
    land = next(i for i, p in enumerate(paras) if p.startswith('Behind the whole fort lies one continuous landscape'))
    style = [p for p in paras if p.startswith('Style:') or p.startswith('No text')]
    fort = list(paras)
    fort[land] = ('Transparency: this picture is the fort alone, to be laid over a separate landscape picture. Everything that is not the fort is fully transparent: '
                  'the sky above the roofs, the narrow margins at the left and right, and the view through every opening onto the outside, that is every window pane, '
                  'the open backs of the Farm and the Pasture and the Gate\'s open arch. Those openings are clean see-through holes with nothing painted in them: '
                  'no sky, no clouds, no hills, no fields, no road. The rooms, walls, corridors, stairs, figures, roofs and the cut-away earth below the ground line stay fully opaque. '
                  'The fort stands on the ground line with its ground floor; a narrow strip of grass and earth at the foot of the fort runs out to the left and right edges. '
                  + SEASON[t].split(':')[0] + ' light, from the left.')
    fort = [p.replace('Background: opaque, painted to every edge.', 'Background: transparent outside the fort and through every opening.') for p in fort]
    open(f'prompts/comp/{cid}-fort.txt', 'w').write('\n\n'.join(fort) + '\n')
    L = ('A wide landscape painting from a finished 2D side-view fantasy management game, the scene only, no interface, no buildings, no people. 16:9 landscape, 1920 × 1080. '
         'It is the backdrop behind a fort, so the lower part of the picture is plain near fields seen straight on.\n\n' + SEASON[t] + '\n\n'
         'The land is painted as three separate layers, one behind another, each with its own clean silhouette and a band of haze between them: far pale snow-capped mountains, '
         'middle wooded hills, near fields with hedgerows, a few trees and a dirt road that starts at the bottom centre of the picture and winds straight back toward the hills. '
         'Each farther layer is paler and softer. The horizon, where the far fields meet the hills, is one straight level line exactly at the vertical middle of the picture; '
         'the mountains rise above it into the sky; below it the near fields run to the bottom edge.\n\n' + '\n\n'.join(style))
    open(f'prompts/comp/L{t}.txt', 'w').write(L + '\n')
    print(cid, len(fort), 'paras')
