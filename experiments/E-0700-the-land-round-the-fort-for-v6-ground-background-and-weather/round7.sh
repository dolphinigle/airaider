#!/usr/bin/env bash
# two near lands again, then the ground of every final concept picture, eight at once
cd "$(dirname "$0")"; F() { python3 -c "import final as F
for a in '$*'.split(): print('f-'+a+':'+F.V[a[:-2].capitalize()]['fort'])"; }
./draw.sh f-riverlands-b 1672x941 raw/earth/f-riverlands.png & ./draw.sh f-marsh-a 1672x941 raw/earth/f-marsh.png & wait
A=$(python3 -c "import final as F
print(*[n.lower()+'-'+t for n in F.V for t in 'ab'])")
python3 rooms.py $(F $A) > /dev/null; python3 final.py soil $A
for a in $A; do echo $a; done | xargs -P 8 -I{} ./draw.sh f-{}s 1672x941 raw/earth/f-{}s.png
python3 final.py set $A; python3 page.py /mnt/work/airaider/airaider-splash/pages/fort-land
python3 pair.py $A > raw/f-pair.txt; python3 leaf.py f-riverlands-b f-marsh-a f-savanna-b f-waterside-a f-waterside-b f-desert-a | grep -E "==|SIZE"; python3 under.py $(for a in $A; do echo f-${a}f; done) > raw/f-under.txt; echo done
