"""Compare new recordings with every shipped recording, using E-0464's thresholds.

FPCALC=/path/to/fpcalc python3 fingerprint.py
"""
import json
import os
from pathlib import Path
import subprocess

import numpy as np

import build
from inventory import RAW


def main():
    tracks = list(build.prepare.all_tracks(build.prepare.load_catalog()))
    old_ids = {t["id"] for t in build.tracks(build.old_library())}
    cache = RAW / "fingerprints"
    cache.mkdir(exist_ok=True)
    rows = []
    for i, track in enumerate(tracks):
        path = cache / (track["id"] + ".json")
        if not path.exists():
            result = subprocess.run([os.environ["FPCALC"], "-raw", "-json", "-length", "55",
                str(build.prepare.AUDIO / (track["id"] + ".ogg"))], capture_output=True, text=True)
            data = json.loads(result.stdout)
            assert data["fingerprint"], (track["id"], result.stderr)
            path.write_text(json.dumps(data) + "\n")
        rows.append({"id": track["id"], **json.loads(path.read_text())})
        if i % 100 == 0:
            print("Fingerprinted", i, "/", len(tracks), flush=True)
    pop = np.array([int(x).bit_count() for x in range(256)], dtype=np.uint8)
    flagged = []
    nearest = []
    for width in (110, 280):
        eligible = [row for row in rows if len(row["fingerprint"]) >= width + 32]
        matrix = np.array([r["fingerprint"][:width + 32] for r in eligible], dtype=np.uint32)
        for i, row in enumerate(eligible):
            if row["id"] in old_ids:
                continue
            best = np.ones(len(matrix))
            for offset in range(33):
                bits = np.bitwise_xor(matrix[:, offset:offset + width], matrix[i, 16:16 + width])
                error = pop[bits.view(np.uint8)].sum(axis=1) / (32 * width)
                best = np.minimum(best, error)
            best[i] = 1
            j = int(np.argmin(best))
            nearest.append({"frames": width, "a": row["id"], "b": eligible[j]["id"], "bit_error": float(best[j])})
            for j in np.flatnonzero(best < .19):
                flagged.append({"frames": width, "a": row["id"], "b": eligible[j]["id"], "bit_error": float(best[j])})
    result = {"recordings": len(tracks), "new": sum(t["id"] not in old_ids for t in tracks),
              "method": "Chromaprint fpcalc 1.6.2, first 55 seconds. 110- and 280-frame windows, ±16-frame offsets; bit error below 0.19 flags a possible duplicate.",
              "flagged": flagged, "nearest": sorted(nearest, key=lambda n: n["bit_error"])[:20]}
    (RAW / "fingerprint-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
