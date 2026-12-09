# E-0480: a Haiku read of a drawn image (the cheap vision rule), through tools/art_vision.py read_haiku.
import sys
sys.path.insert(0, sys.argv[1])
from art_vision import read_haiku
img, q = sys.argv[2], sys.argv[3]
print(read_haiku([img], q, 'You check game art. Answer plainly and briefly, in short numbered lines.'))
