cd "$(dirname "$0")"; for s in spring autumn winter; do for l in front mid far; do echo $s $l; done; done | xargs -P 5 -L 1 bash -c './draw.sh ss-$0-$1 3840x1600 raw/pics/season-${0}1.png'
