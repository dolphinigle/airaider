"""Measure EBU R128 three-second windows in every packaged battle recording."""
import json
import re
import statistics
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[2]
music = root / "v6/apps/game/music"
catalog = json.loads((music / "library.json").read_text())
output = {}
for pair in catalog["quest"]:
    track = pair["battle"]
    log = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i",
                          str(music / "audio" / (track["id"] + ".ogg")),
                          "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    windows = [max(-120.0, float(s)) for s in re.findall(r"\bt:\s*[\d.]+\s+TARGET:.*?\bS:\s*(\S+)", log)]
    start = round(track.get("entry_seconds", 0) * 10)
    # Each S reading is the trailing three seconds. Exclude the mastering tail from dropout counts.
    interior = windows[start + 29:-30]
    quiet = longest = 0
    for level in interior:
        quiet = quiet + 1 if level < -30 else 0
        longest = max(longest, quiet)
    print(f"{track['title']:29} {start/10:5.1f}s  first 3s {windows[start+29]:6.1f}  "
          f"next 15s median {statistics.median(interior[:150]):6.1f}  "
          f"longest below -30 LUFS {longest/10:5.1f}s", flush=True)
    output[track["id"]] = windows
(Path(__file__).resolve().parent / "raw" / "windows.json").write_text(json.dumps(output))
