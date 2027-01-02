"""python3 missing.py LAND-SEASON...: what is not drawn yet, one line a picture for drawlist.sh. The far layers of the lands built by bowl.py are left out (their old ones are not used), and the m- pieces that fine.py paints."""
import sys,os; import join; D='/mnt/work/airaider/airaider-data/panorama-all/'
for n in sys.argv[1:]:
    l=n.split('-')[0]
    for i in open(D+n+'/todo.txt').read().split():
        if join.pic(f'{D}{n}/raw/pics/{i}') or (l in('forest','jungle','riverlands') and i[0] not in 'fm') or (i[0]=='m' and os.path.isdir(f'{D}{n}-fine')): continue
        print(n,i)
