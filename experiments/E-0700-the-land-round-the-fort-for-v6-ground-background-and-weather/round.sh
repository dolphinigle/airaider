# bash round.sh <id> ...   checks of a round of whole pictures: sizes, path, the fort stood in, the Gate's view, beauty against B
cd "$(dirname "$0")"; python3 ruler.py "$@" & python3 -c "
import sys, scale as S
for v in sys.argv[1:]: S.nums(f'raw/pics/{v}.png')" "$@" & for v in "$@"; do python3 standin.py raw/pics/$v.png raw/shots/st/$v.jpg & done; wait
G=(); for v in "$@"; do G+=(raw/shots/st/$v-gate.png); done; python3 gateview.py "${G[@]}" | cut -c1-420 & python3 - "$@" <<'P'
import sys; sys.path.insert(0,'.'); import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
B=Image.open('raw/pics/whole-taiga6.png').convert('RGB').resize((1920,800)); V=sys.argv[1:]
q='First: the approved landscape. Second: a new version with a smaller-scaled meadow that runs far away. Very short: 1 Pretty, x/10 each. 2 What is poorer than before: birches, spruces, flowers, colour, boulders? 3 A low grassy rise along the front edge that hides a part of the path? 4 Front edge straight, cut earth fine? 5 Repeated or stamped-looking plants, anything odd?'
with T(3) as x: [print('##',v,r[:900],'\n') for v,r in zip(V,x.map(lambda v:K.L.ask([B,Image.open(f'raw/pics/{v}.png').convert('RGB').resize((1920,800))],q),V))]
P
wait
