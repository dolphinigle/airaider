# after label.py (resume.sh): what sways, and the second look at the effects, for everybody in late.txt
cd "$(dirname "$0")"; L="$(cat late.txt)"; while systemctl --user is-active -q airaider-new-label3; do sleep 20; done; echo "read $(date +%H:%M)"
SLOTS=6 python3 -u -B sway.py $L >> raw/sway.log 2>&1; echo "sway $(date +%H:%M)"
python3 -u -B - $L <<'P'
import sys,json,glob,os
U=sys.argv[1:]; sys.argv=['x']; os.chdir(glob.glob('../E-0744-*')[0]); sys.path.insert(0,os.getcwd()); import merclook as M
for f in glob.glob(M.OUT+'/7[68]??.json'):
    o=json.load(open(f)); k=[u for u in U if u in o]
    if k: [o.pop(u) for u in k]; json.dump(o,open(f,'w'))
n=7637
while os.path.exists(f'{M.OUT}/{n}.json'): n+=1
print(n,dict(M.chunk(n,U)),flush=True)
P
echo "seen $(date +%H:%M)"; echo SOFT DONE
