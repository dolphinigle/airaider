"""Where every quest curio's paint begins on its left, from top to bottom, measured on its picture: assets/v6/quests/curio-edges.json, "places/quests/curio-edges" in the game.
   Whoever tries something at it stops there (D-1103 point 4685). Twelve bands of the same height, each in thousandths of the picture's width; -1: nothing is painted there.
   python3 tools/media/curio_edges.py      about two minutes; run it again whenever a curio is new or drawn again"""
import glob, json, os, pathlib
from multiprocessing import Pool
from PIL import Image
BANDS = 12
FROM = glob.glob("/mnt/work/airaider/airaider-data/experiments/E-0676*/raw/cuts")[0]
TO = pathlib.Path("/mnt/work/airaider/assets/v6/quests/curio-edges.json")


def edge_of(path):
    clear = Image.open(path).convert("RGBA").getchannel("A").point(lambda share: 255 if share >= 128 else 0)
    wide, high = clear.size
    def begins(band):
        columns = clear.crop((0, high * band // BANDS, wide, high * (band + 1) // BANDS)).resize((wide, 1), Image.BOX).tobytes()
        # A tenth of the band's height is painted: a single straw doesn't count.
        return next((round(1000 * x / wide) for x, painted in enumerate(columns) if painted >= 25), -1)
    return os.path.basename(path).removesuffix("a.webp"), [begins(band) for band in range(BANDS)]


if __name__ == "__main__":
    os.nice(19)
    with Pool(3) as some:
        rows = dict(some.imap(edge_of, sorted(glob.glob(f"{FROM}/q*a.webp")), 50))
    # One curio a line, so that a change of one is a change of one line.
    TO.write_text("{\n" + ",\n".join(f"{json.dumps(key)}: {json.dumps(row)}" for key, row in sorted(rows.items())) + "\n}\n")
    print(len(rows), "curios have their edge")
