"""boss_bar.py: the boss's name and life bar as a woodcut (D-1103 point 4478): the style sheet raw/pics/boss-plates.png and the prompts boss-bar-a to -c. raw/pics/boss-still.png is a frame of film 5 at 1:45."""
import glob; from PIL import Image
A='/mnt/work/airaider/assets/v6/quest-ui/titles/plate-'
im=Image.new('RGB',(1500,1150),'#8d93a0');y=20
for n in('crypt','combat-start','enemy-on-the-rise','blood-moon'):
    f=sorted(glob.glob(A+n+'*.webp'))[0];q=Image.open(f).convert('RGBA');s=min(1100/q.width,260/q.height);q=q.resize((round(q.width*s),round(q.height*s)),Image.LANCZOS);im.paste(q,((1500-q.width)//2,y),q);y+=280
im.save('raw/pics/boss-plates.png')
HEAD='''Attached picture 1 is a screen of a fantasy game: a fight against a boss, the Jaw Jailer, a hulking horned beast in armour of bones, in a crypt. At the top in the middle stand his NAME on a dark red ribbon and under it his long LIFE BAR. They look too plain and too glossy. Attached picture 2 shows four title plates of the same game, whose style is loved: colour woodcuts cut out of paper, bold carved black lines, a few flat matte inks, a lively outline, free on the scene without any sheet of paper behind them.

Paint the screen of picture 1 again exactly as it is, the same room, people, boss, cards and texts in the same places, and change only the boss's name and life bar at the top: they become ONE proud piece in the woodcut style of picture 2.

'''
TAIL='''

The name "Jaw Jailer" is large, level and easy to read, in a sturdy old-style letter, cream on dark. How much life is left is understood at a glance: the bar is about 60 per cent full, a bright even red, the empty rest at the right nearly black, with a clear straight edge between them; nothing lies over it. The whole piece is about 900 pixels wide and at most 150 high on a page 1600 wide, in the middle at the top, under the small line with the place's name and the waves, and covers nobody's head. No other words or numbers are added. 16:9.'''
O={'a':'''THE TWO JAWS: the life bar is held at each end in the open jaws of a big woodcut beast's skull with horns, bone white with black carved lines, the skulls looking inward and biting into the bar's ends. The bar's frame is dark carved wood with iron bands. Above it, resting on the bar, the name on a torn strip of deep crimson paper with a black edge.''',
'b':'''THE WAR BANNER: a ragged black and crimson war banner hung level from a long iron spear, its lower edge torn into points, two crossed axes and a tuft of black feathers at each end. The name stands on the middle of the cloth. The life bar is the broad band sewn along the banner's lower part, framed in thin old gold.''',
'c':'''HIS OWN PIECE, made for this one boss: at the left end a big round woodcut of his own horned head with the bone mask, looking grimly to the right, reaching out over the edge of the piece. From it runs a heavy iron plate like the door of a dungeon, with rivets, a padlock and broken chains hanging at the right end. The name is on the plate; the life bar is a long slot in the iron under it, glowing red like the light in a dungeon, its frame of plain iron.'''}
for k,v in O.items(): open(f'prompts/boss-bar-{k}.txt','w').write(HEAD+v+TAIL)
