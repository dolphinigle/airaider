# look.sh ID: colours one drawing for the page and has Haiku read it blind
i=$1; [ -n "$NOCOLOUR" ] || python3 colour.py $i > raw/look/c-$i.txt; python3 -c "
from PIL import Image; Image.open('raw/pics/$i.png').convert('RGB').resize((1024,1024)).save('raw/look/v-$i.jpg')"
echo "Read $PWD/raw/look/v-$i.jpg . A woodcut to be printed behind text. Five short lines: 1) what it shows, the animal and the thing; 2) the animal's body: legs, tail, horns, anything wrong; 3) the weapon: which kind, is it whole and well joined; 4) is anything important cut off at an edge; 5) letters, or large solid black areas?" | timeout 100 claude -p --model haiku --allowedTools Read > raw/look/v-$i.txt 2>/dev/null
