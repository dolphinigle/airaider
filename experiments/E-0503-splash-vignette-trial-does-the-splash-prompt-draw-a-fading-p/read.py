# E-0503: Haiku reads each trial splash on mid-grey (the grey is transparency): is there a vignette, does it fade, does it clear the edges.
import sys, json, os
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
from PIL import Image
from cut import haiku, on_grey
here = os.path.dirname(os.path.abspath(__file__))
Q = ("The image is a character's splash art on the left and four face portraits in a column on the right, on a plain mid-grey background (the grey is where the image is transparent). "
     "Answer each with yes or no and one short sentence:\n1. Behind the splash character, is there a partial background of a place (scenery, a room, props), not just the character?\n"
     "2. What place is it, in a few words?\n3. Does that background fade out or break off before the edges of the splash area, leaving grey around it (not a full rectangle filling the area)?\n"
     "4. Does anything in the splash touch the image edges or the cyan line?\n5. Do the four faces have no background scenery behind them?\n6. Is the character's whole body, head to feet, visible?")
for k in (sys.argv[1:] or ['a', 'b']):
    img = Image.open(os.path.join(here, 'raw', f'{k}.png'))
    print(f'== {k}'); print(haiku([(on_grey(img), 'image/png')], Q, 'You check game art and answer plainly.')[0])
