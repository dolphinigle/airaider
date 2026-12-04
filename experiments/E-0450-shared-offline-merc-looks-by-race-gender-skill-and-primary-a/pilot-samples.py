"""Build the comparison from the actual game-size pilot strips."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
LOOKS = [
    ('wolfkin-man/ranged-6', 'Wolfkin wharf sling runner'),
    ('easterner-woman/tailoring-2', 'Korean pattern drafter'),
]


def main():
    strips = []
    for key, title in LOOKS:
        path = ROOT / 'raw' / 'draws' / key / 'native-review' / 'game-strip.jpg'
        with Image.open(path) as image:
            strips.append((title, image.convert('RGB')))
    label_height = 36
    board = Image.new('RGB', (max(strip.width for _, strip in strips),
                              sum(strip.height + label_height for _, strip in strips)), '#242120')
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
    draw = ImageDraw.Draw(board)
    y = 0
    for title, strip in strips:
        draw.text((12, y + 7), title, fill='#f0ede7', font=font)
        board.paste(strip, (0, y + label_height))
        y += label_height + strip.height
    output = ROOT / 'pilot-game-size-comparison.jpg'
    board.save(output, quality=94)


if __name__ == '__main__':
    main()
