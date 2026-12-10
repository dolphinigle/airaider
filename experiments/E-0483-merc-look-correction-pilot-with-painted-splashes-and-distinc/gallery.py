"""Export the E-0483 library images from delivered merc WebPs."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
RAW = HERE / 'raw'
OLD_SPLASH = HERE.parents[1] / 'v5/public/img/units/shared/catkin-woman/cooking-5-splash.webp'
EARLIER_DRAWS = (HERE.parent / 'E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a'
                 / 'raw/draws')
EARLIER_TRIALS = {'northerner-man/cooking-4', 'catkin-man/natural-weapons-2'}
LOOKS = (
    'northerner-man/cooking-4',
    'wolfkin-man/crossbow-3',
    'catkin-man/natural-weapons-2',
    'dragonkin-man/polearm-2',
    'catkin-woman/cooking-5',
    'dragonkin-woman/lightning-magic-2',
    'easterner-woman/weapon-and-shield-2',
    'southerner-woman/beast-form-2',
)
POSES = {
    'idle': 'Idle A', 'idle-b': 'Idle B', 'walk': 'Walk A', 'walk-b': 'Walk B',
    'work': 'Work A', 'work-b': 'Work B', 'rest': 'Rest A', 'rest-b': 'Rest B',
    'windup': 'Wind-up', 'attack': 'Attack', 'hurt': 'Hurt', 'celebrate': 'Victory',
    'serious': 'Serious', 'leisure': 'Leisure',
}
FACES = {'face': 'Neutral', 'face-happy': 'Happy', 'face-serious': 'Serious',
         'face-shocked': 'Shocked'}
MOTION = (
    ('idle', 'idle-b'), ('walk', 'walk-b'), ('work', 'work-b'),
    ('rest', 'rest-b'), ('windup', 'attack'),
)
BACKGROUND = '#666666'
GAME_SIZE = (188, 150)
LABEL_HEIGHT = 22


def source(directory, role):
    return directory / f'u-{role}.webp'


def rgba(path):
    with Image.open(path) as image:
        return image.convert('RGBA')


def splash_preview(source_path, target):
    image = rgba(source_path)
    alpha = image.getchannel('A')
    if alpha.getextrema() != (0, 255):
        raise ValueError(f'Unexpected splash alpha: {source_path}')
    invisible = alpha.point([255] + [0] * 255)
    preview = image.copy()
    preview.paste((0, 0, 0, 0), mask=invisible)
    preview.save(target)
    exported = rgba(target)
    if preview.tobytes() != exported.tobytes() or exported.getchannel('A').tobytes() != alpha.tobytes():
        raise ValueError(f'PNG export changed the splash pixels: {target}')
    for background in ('black', 'white', BACKGROUND):
        backdrop = Image.new('RGBA', image.size, background)
        if (Image.alpha_composite(backdrop, image).tobytes() !=
                Image.alpha_composite(backdrop, exported).tobytes()):
            raise ValueError(f'Splash differs over {background}: {target}')


def label_font():
    try:
        return ImageFont.truetype('DejaVuSans.ttf', 15)
    except OSError:
        return ImageFont.load_default()


def game_frame(path):
    image = rgba(path)
    height = GAME_SIZE[1]
    width = round(image.width * height / image.height)
    return image.resize((width, height), Image.LANCZOS)


def pose_board(items, columns):
    width, height = GAME_SIZE
    cell_height = height + LABEL_HEIGHT
    positions = []
    column = row = 0
    for title, image, span in items:
        if image.width > span * width:
            raise ValueError(f'{title} exceeds its pose panel width')
        if column + span > columns:
            column, row = 0, row + 1
        positions.append((title, image, column * width, row * cell_height))
        column += span
    board = Image.new('RGB', (width * columns, cell_height * (row + 1)), BACKGROUND)
    draw = ImageDraw.Draw(board)
    font = label_font()
    for title, image, x, y in positions:
        draw.text((x + 6, y + 2), title, fill='white', font=font)
        board.paste(image, (x, y + LABEL_HEIGHT), image)
    return board


def faces_board(directory):
    width, height = 160, 160
    board = Image.new('RGBA', (width * len(FACES), height + LABEL_HEIGHT))
    draw = ImageDraw.Draw(board)
    font = label_font()
    for i, (role, title) in enumerate(FACES.items()):
        image = rgba(source(directory, role))
        image.thumbnail((width, height), Image.LANCZOS)
        x = width * i
        draw.text((x + width // 2, 2), title, fill='white', font=font,
                  anchor='mt', stroke_width=1, stroke_fill='#202020')
        board.alpha_composite(image, (x + (width - image.width) // 2, LABEL_HEIGHT))
    return board


def splash_comparison(previous, previous_title, new_splash):
    width, height = 380, 480
    board = Image.new('RGBA', (width * 2, height + LABEL_HEIGHT))
    draw = ImageDraw.Draw(board)
    font = label_font()
    for i, (title, path) in enumerate(((previous_title, previous), ('Pilot', new_splash))):
        image = rgba(path)
        image.thumbnail((width, height), Image.LANCZOS)
        x = width * i
        draw.text((x + width // 2, 2), title, fill='white', font=font,
                  anchor='mt', stroke_width=1, stroke_fill='#202020')
        board.alpha_composite(image, (x + (width - image.width) // 2,
                                      LABEL_HEIGHT + height - image.height))
    return board


def inspect(path):
    size = path.stat().st_size
    if size >= 10_000_000:
        raise ValueError(f'Gallery image exceeds 10 MB: {path}')
    with Image.open(path) as image:
        return {'path': str(path.absolute()), 'width': image.width,
                'height': image.height, 'bytes': size}


def export(look, raw):
    directory = raw / look
    target = raw / 'gallery' / look
    target.mkdir(parents=True, exist_ok=True)
    splash = target / 'splash.png'
    faces = target / 'faces.png'
    poses = target / 'poses.png'
    motion = target / 'motion.gif'
    comparison = target / 'splash-comparison.png'
    labels = {}
    splash_source = source(directory, 'splash')
    if splash_source.exists():
        splash_preview(splash_source, splash)
        (target / 'splash.webp').unlink(missing_ok=True)
        labels[splash] = 'Pilot splash'
        previous = None
        if look == 'catkin-woman/cooking-5':
            previous, title = OLD_SPLASH, 'Installed'
        elif look in EARLIER_TRIALS:
            previous, title = source(EARLIER_DRAWS / look, 'splash'), 'Earlier trial'
        if previous and previous.exists():
            splash_comparison(previous, title, splash_source).save(comparison)
            labels[comparison] = f'{title} and pilot splash'
    if all(source(directory, role).exists() for role in FACES):
        faces_board(directory).save(faces)
        labels[faces] = 'Four facial expressions'
    if all(source(directory, role).exists() for role in POSES):
        frames = {role: game_frame(source(directory, role)) for role in POSES}
        pose_board([(title, frames[role], 2 if role == 'attack' else 1)
                    for role, title in POSES.items()], 4).save(poses)
        labels[poses] = 'Fourteen delivered poses'
        phases = []
        for phase in zip(*MOTION):
            # Wind-up and attack share a double-width panel and the same left anchor.
            board = pose_board([(POSES[role], frames[role], 2 if role in MOTION[-1] else 1)
                                for role in phase], 3)
            phases.append(board.quantize(colors=256))
        phases[0].save(motion, save_all=True, append_images=phases[1:], duration=420,
                       loop=0, optimize=False)
        labels[motion] = 'Idle, walk, work, rest, and attack pairs'
    return {path.stem: {**inspect(path), 'label': title} for path, title in labels.items()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('looks', nargs='*', metavar='LOOK')
    args = parser.parse_args()
    unknown = set(args.looks) - set(LOOKS)
    if unknown:
        parser.error(f'Unknown looks: {", ".join(sorted(unknown))}')
    gallery = {look: export(look, RAW) for look in args.looks or LOOKS}
    print(json.dumps(gallery, indent=2))


if __name__ == '__main__':
    main()
