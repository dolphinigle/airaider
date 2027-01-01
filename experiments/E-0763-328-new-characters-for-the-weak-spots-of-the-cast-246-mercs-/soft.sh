# what is left for the 325 and the ten once all are cut and read, in order
up(){ systemctl --user is-active -q $1; }; P=/mnt/work/airaider/4/experiments/E-0763-328-new-characters-for-the-weak-spots-of-the-cast-246-mercs-/portions.sh; T10="$(cat /mnt/work/airaider/4/experiments/E-0784-ten-new-mediterranean-southerners-strongly-spanish-and-itali/raw/label.txt)"; A325="$(tr '\n' ' ' < /mnt/work/airaider/4/experiments/E-0763-328-new-characters-for-the-weak-spots-of-the-cast-246-mercs-/raw/label.txt)"; ALL="$A325 $T10"
F5="southerner-man--dual-wield-5 southerner-woman--thrall-natural-weapons-3 elf-man--two-handed-graceful-5 wolfkin-woman--crafting-6 wolfkin-woman--two-handed-graceful-5"
miss(){ for n in $ALL; do [ -s $1/$n.json ] || echo $n; done; }
while up airaider-new-label3; do sleep 20; done; echo "read $(date +%H:%M)"
cd /mnt/work/airaider/4/experiments/E-0763-328-new-characters-for-the-weak-spots-of-the-cast-246-mercs-; SLOTS=6 python3 -u -B sway.py $F5 $T10 >> raw/sway.log 2>&1; echo "sway $(date +%H:%M)"
python3 -u -B - $F5 <<'P'
import sys,json,glob,os
U=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/mnt/work/airaider/4/experiments/E-0744-effect-marks-on-everything-but-the-mercs-20-of-each-set-show'); os.chdir('/mnt/work/airaider/4/experiments/E-0744-effect-marks-on-everything-but-the-mercs-20-of-each-set-show'); import merclook as M
for f in glob.glob(M.OUT+'/763[0-5].json'):
    o=json.load(open(f)); k=[u for u in U if u in o]
    if k: [o.pop(u) for u in k]; json.dump(o,open(f,'w'))
if not os.path.exists(M.OUT+'/7636.json'): print(dict(M.chunk(7636,U)),flush=True)
P
(cd /mnt/work/airaider/4/experiments/E-0784-ten-new-mediterranean-southerners-strongly-spanish-and-itali && SLOTS=6 python3 -u -B with763.py after seen); echo "seen $(date +%H:%M)"
echo SOFT DONE
