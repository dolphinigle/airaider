#!/usr/bin/env bash
# draws the 64 of sample.json (the approved tables' own pictures are not drawn again): prompts, eight at once on the Codex subscription, keyed, measured. Resumes.
cd "$(dirname "$0")"; H=$PWD; W=$(ls -d "$H"/../E-0620-*); E19=$(ls -d "$H"/../E-0619-*); E64=$(ls -d "$H"/../E-0564-*); cd "$W"
sed "s#^cd .*#cd '$W'; id=\$1; here=\$(pwd)#" "$E64/pilot-draw.sh" | sed 's#^timeout -k#cd "$(mktemp -d)"; timeout -k#; s# > "raw/$O/$id-worker.txt" 2> "raw/$O/$id-worker.log"# > "$here/raw/$O/$id-worker.txt" 2> "$here/raw/$O/$id-worker.log"#; s#^echo "\$id#cd "$here"; echo "$id#' > "$H/raw/draw1.sh"  # from an empty folder: inside the repo Codex follows AGENTS.md and pulls (E-0622)
python3 - "$H" > "$H/raw/list.txt" <<'P'
import json, sys
for t, v in json.load(open(sys.argv[1] + '/sample.json')).items():
    if t not in ('wolfkin-man', 'elf-woman'):
        for k in v: print(t, k, *v[k])
P
while read -r t k a b; do mkdir -p "raw/$t-$k/pics" "raw/$t-$k/keyed"; python3 -B write.py $t $k prompts $a $b > "raw/$t-$k/prompts.log" 2>&1 < /dev/null || { echo "PROMPTS FAILED $t $k"; tail -2 "raw/$t-$k/prompts.log"; }; done < "$H/raw/list.txt"
[ "$1" = prompts ] && exit
awk '{print $1"-"$2, $3; print $1"-"$2, $4}' "$H/raw/list.txt" | xargs -P 8 -L 1 bash -c 'P=$1/prompts O=$1/pics bash "$0" $2' "$H/raw/draw1.sh"
while read -r t k a b; do for i in $a $b; do echo "$t-$k $i"; done; done < "$H/raw/list.txt" | xargs -P 3 -L 1 bash -c 'f=raw/$1/pics/$2.png; [ -f "$f" ] && python3 "$0/facekey.py" "$f" "raw/$1/keyed/$2.png" && python3 "$0/frame.py" "$f"' "$E19"
