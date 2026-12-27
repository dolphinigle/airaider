"""after.py <kingdom> [from] [to]: merges <kingdom>-1e into <kingdom>-1 -> <kingdom>-2, and puts the mended part before | after side by side -> raw/look-r/<kingdom>-ba.png"""
import sys, subprocess
from PIL import Image
k = sys.argv[1]; a, b = (sys.argv[2:4] + ['1', '2'])[:2] if len(sys.argv) > 3 else ('1', '2'); subprocess.run(['python3', '-W', 'ignore', 'fix.py', 'merge', f'{k}-{a}', f'{k}-{a}e', f'{k}-{b}', '60'], check=True)
o = Image.new('RGB', (1672, 1892), 'white')
for i, n in enumerate((a, b)): o.paste(Image.open(f'raw/pics/{k}-{n}.png').convert('RGB'), (0, i * 951))
o.save(f'raw/look-r/{k}-ba.png')
