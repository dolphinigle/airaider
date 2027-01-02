"""python3 season.py: the accepted summer pictures of the lands whose layers were painted anew, painted again in autumn, winter and spring (the designer, 2 January 2027: "generate their 4 seasons").
Each summer picture is attached; only the plants change (point 3480), never light, rock or water. Writes <folder>-<season>/{ask,prompts} and season-todo.txt (folder id [second picture]); draw them with drawlist.sh.
bowl.py LAND SEASON and join.py LAND SEASON then build the land from them as they built the summer."""
import os,json,sys; from PIL import Image
D='/mnt/work/airaider/airaider-data/panorama-all/'; A='/mnt/work/airaider/assets/v6/land/'; Y=('autumn','winter','spring')
NAME={'autumn':'late autumn','winter':'winter','spring':'early spring'}
W={  # what the season does to the plants of a land: seen from far away, and close to the fort
'forest':{'autumn':('The leaf woods have turned: crowns of gold, amber, orange, russet and some deep red side by side, with a few still green and a few half bare, so that the woods are a rich soft patchwork; the folds between them stay deep and dark.',
  'The oaks, beeches and birches stand in gold, orange and russet, some half bare with their twigs showing; the ferns are brown and bent, the hazels yellow. Small fallen leaves, each no larger than a hand, lie strewn in the grass.'),
 'winter':('The leaf woods are bare and lie under snow: each crown is a soft round tuft of fine grey-brown twigs with white snow on its top, and white snow lies on the ground between them; the folds keep their soft blue-grey shade.',
  'The trees are bare, every branch and fine twig carries a line of snow; the bushes are low snowy balls of twigs; smooth snow lies on the ground. No weed and no stalk sticks out of it.'),
 'spring':('The leaf woods are just coming into leaf: airy crowns of fresh, light yellow-green, some still bare and brown-violet with buds, and here and there single wild cherries in white blossom; the folds between them stay deep green.',
  'The trees carry small, fresh, light green first leaves with their twigs showing through; wild cherries and blackthorn stand in white blossom; bluebells and small white anemones are tiny specks in the fresh grass.')},
'jungle':{'autumn':('It is the late rainy season. It stays a dense green jungle; here and there single crowns are thin, yellowed or rusty brown, scattered unevenly, about one in six.',
  'The palms carry hanging clusters of orange fruits and a skirt of dead brown fronds under the green ones; the big leaves are torn and have holes, the ferns have brown, curled tips; the flowers are gone, brown seed pods hang in their place.'),
 'winter':('It is a short cold winter. It stays a dense green jungle; a thin dusting of white snow lies on the tops of the crowns, the green seen everywhere below it, and single crowns, about one in eight, have lost their leaves and are soft grey-brown tufts.',
  'Of the palms only the youngest fronds stand green, the others hang down dry and brown; the big leaves are withered and folded, the ferns flat and brown; the flowers are gone. A thin dusting of snow lies on the fronds, and in patches on the ground, with moss and leaves seen everywhere.'),
 'spring':('It is spring, when everything sprouts. Many crowns push out soft, bright, light green new leaves between the old dark green ones, scattered unevenly, and a few single crowns carry small white blossom.',
  'The palms push up new folded bright green spears and carry hanging sprays of cream flowers; curled young fern fronds and rolled light green leaves stand between the old ones; pink and white flowers open everywhere.')},
'riverlands':{'autumn':('The woods on the slopes have turned golden, orange and russet, with some green left and a few half-bare crowns; the meadows are dull olive.',
  'The meadow is dull olive and gold, with dry seed heads and brown flower stalks where the flowers were and a few last pale asters; the small trees are golden and half bare, the willows hang thin curtains of yellow leaves with their twigs showing, the bushes carry red berries. Small fallen leaves lie in the grass.'),
 'winter':('It is a cold winter without any snow. The woods on the slopes are bare: soft grey-brown tufts of fine twigs, touched with thin white frost, with some dark evergreen ones between them; the meadows are withered, straw brown and dull green. No snow, no white ground.',
  'It is a cold winter without any snow. The meadow is withered and flat, straw brown and dull green, only the tips of the blades carry a thin rim of frost; the flowers are gone, a few dry stalks stand in their place; the trees, willows and bushes are bare, fine twigs touched with frost. No snow, no white ground.'),
 'spring':('The woods on the slopes are coming into leaf, fresh light yellow-green, with many trees in white and pale pink blossom; the meadows are fresh green.',
  'The meadow is fresh light green, dotted with low yellow and white flowers, cowslips and daisies, in place of the tall summer flowers; the small trees and bushes stand in white blossom, the willows hang long thin twigs with tiny bright yellow-green leaves and catkins.')},
'hills':{'autumn':(None,'The great tree is half bare, with thin red and gold crown and its twigs showing; the woods on the hill are red, orange and gold, the turf is dull olive, the heather russet, the bracken golden. Small fallen leaves, each no larger than a hand, lie strewn on the short turf.'),
 'winter':(None,'All lies under smooth snow: the great tree is bare, every branch and twig with a line of snow, the woods are bare and lined with white, the boulders carry caps of snow. No weed and no stalk sticks out of the snow.'),
 'spring':(None,'The great tree carries small, first, light green leaves with its dark twigs showing; the woods are airy, bare twigs and first light green; the turf is fresh green with tiny specks of flowers, the gorse golden yellow.')},
'mountains':{'autumn':('The peaks keep their snow as it is. In the country under them the leaf woods and larches are golden and orange between dark firs, the meadows tawny.',None),
 'winter':('The peaks are deep in snow, and the country under them lies under snow too: white slopes and white meadows with dark blue-green firs that carry snow; the rivers and lakes are pale ice.',None),
 'spring':('The peaks are still deep in snow, its edge lies lower than in summer; in the country under them the meadows and leaf woods are fresh light green, with patches of old snow in the shade.',None)},
'waterside':{'autumn':('The bushes and trees on the island are golden, orange and russet, with some green left.',None),
 'winter':('It is a mild winter without any snow. The trees and bushes on the island are bare, fine grey-brown twigs, and the grass is straw-coloured. No snow, no frost.',None),
 'spring':('The bushes and trees on the island are fresh light green, with some white blossom.',None)}}
WHAT={'forest':'the wide forest land','jungle':'the jungle land','riverlands':'the river land','hills':'the land of green hills','mountains':'the mountain land','waterside':'the sea coast'}
JOBS=[('forest','forest-bowl','back bowl r3 r2 r1 woods'.split(),0),('forest','forest-bowl','Ls Rs'.split(),1),('jungle','jungle-bowl','back far zig river ridge-b ridge'.split(),0),('jungle','jungle-bowl','near Ls Rs'.split(),1),
('riverlands','riverlands-bowl',['falls'],0),('riverlands','riverlands-bowl',['slope','Ls','Rs'],1),('hills','hills-front',['L2','R2'],1),('mountains','mountains-far',['F'],0),('waterside','waterside-foam',['w'],0)]
EXTRA={('forest','back'):' The far snowy mountain tips stay as they are; the last blue ridges at their feet show the season only faintly, as through much air.',('forest','winter','back'):' The far blue ridges lie under snow, pale blue-white.',('jungle','near'):''}
def text(l,s,k,near,two):
    ends='The fort\'s ground at the bottom of the picture' if k in('Ls','Rs','L2','R2') else None
    return f"""The {'first' if two else ''} attached picture is a finished piece of our own painting, one layer of {WHAT[l]} of our own side-on fantasy game, in summer, on flat magenta. Paint the very same picture again in {NAME[s]}, the same size.

The season shows in the PLANTS: each one stays where it stands, as large as it is, with the same trunk and the same height, but its leaves, twigs and flowers are redrawn for the season, not just tinted. {W[l][s][1 if near else 0]}{EXTRA.get((l,s,k),EXTRA.get((l,k),''))}{' The second attached picture shows the same ground of this land in this season, in our older painting: the ground takes its colours and its kind of grass, leaves or snow from there; nothing else is taken from it.' if two else ''}

Everything else stays exactly as it is, line for line: the shape of the land and its upper edge against the magenta, every hill, fold, rock, stone, building, waterfall, river and water, the cut edge of the earth where there is one, the even daylight and the colours of rock, earth and water. What is cut off by the picture's edge stays cut off there. Where it is flat magenta, it stays flat magenta, at the same places; between bare twigs the magenta shows too.

Same calm painted way, clear simple shapes, soft contrast, clear air. Clean natural edges against the magenta: no light rim, no outline, no fringe of another colour. No mist, no people, no animals, no text. Add nothing else.""".replace('The  attached','The attached')
def main():
    T=json.load(open(A+'lands.json'))['lands']; todo=[]
    for l,f,ks,near in JOBS:
        for s in Y:
            o=D+f+'-'+s+'/'; [os.makedirs(o+d,exist_ok=True) for d in('ask','prompts','raw/pics','raw/logs')]
            for k in ks:
                Image.open(D+f+'/raw/pics/'+k+'.png').convert('RGB').save(o+f'ask/{k}.png'); two=k in('Ls','Rs','L2','R2')
                if two:
                    im=Image.open(A+T[l]['seasons'][s]['front']).convert('RGBA'); w=im.width; c=im.crop((0,0,1254,1480) if k[0]=='L' else (w-1254,0,w,1480)); q=Image.new('RGBA',c.size,(255,0,255,255)); q.alpha_composite(c); q.convert('RGB').save(o+f'ask/{k}-old.png')
                open(o+f'prompts/{k}.txt','w').write(text(l,s,k,near,two)); todo.append(f'{f}-{s} {k}'+(f' {k}-old' if two else ''))
            for k in('back','shoal','ground') if l=='riverlands' and 'falls' in ks else (): Image.open(D+f+f'/raw/pics/{k}.png').save(o+f'raw/pics/{k}.png')   # the blue hills far away and the river are the same all year
    # cut.py and layer.py look for these beside the summer's: link hills-front-<season>/raw/pics/L2, R2 as hills-front/raw/pics/L2-<season>, and mountains-far-<season>'s F the same way, once drawn
    open(D+'season-todo.txt','w').write('\n'.join(todo)+'\n'); print(len(todo),'pictures')
if __name__=='__main__': main()
