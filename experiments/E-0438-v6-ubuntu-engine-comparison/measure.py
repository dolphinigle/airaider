"""Run matched desktop trials sequentially and keep each individual frame interval."""
import argparse
import json
import math
import os
from pathlib import Path
import statistics
import struct
import subprocess
import time

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("cases", nargs="+", help="desktop/quality, for example godot/high web/high")
parser.add_argument("--series", required=True, help="new name for this run group")
args = parser.parse_args()
folder = here / "raw" / args.series
folder.mkdir(exist_ok=False)
summary = []
for index, case in enumerate(args.cases):
    desktop, quality = case.split("/")
    if desktop not in {"godot", "web"} or quality not in {"high", "medium", "low"}:
        raise ValueError(case)
    run = folder / f"{index + 1:02}-{desktop}-{quality}"
    run.mkdir()
    output = run / "result.json"
    environment = {**os.environ, "TRIAL_ASSETS": str(here / "raw/assets"),
                   "TRIAL_OUT": str(output), "TRIAL_QUALITY": quality}
    print(f"Starting {case}", flush=True)
    command = ["bash", str(here / desktop / "run.sh")]
    if desktop == "godot" and os.environ.get("TRIAL_GODOT_BIN"):
        command = [os.path.abspath(os.environ["TRIAL_GODOT_BIN"]), "--windowed"]
    with (run / "console.txt").open("w") as log:
        subprocess.run(command, cwd=here / desktop,
                       env=environment, stdout=log, stderr=subprocess.STDOUT, timeout=180, check=True)
    if desktop == "godot" and "ERROR:" in (run / "console.txt").read_text():
        raise RuntimeError(f"{case} reported an engine error in {run / 'console.txt'}")
    result = json.loads(output.read_text())
    state = result["endState"]
    assert (state["screen"], state["week"], state["gold"], state["food"]) == ("report",25,136,22)
    assert result["quality"] == quality and result.get("ok",result.get("expectedEndOk"))
    assert result["particleBudget"] == {"low":128,"medium":256,"high":512}[quality]
    assert not result.get("effectsMissing") and len(result.get("beats",result.get("beatCoverage",[]))) == 8
    resolution = result["resolution"]
    expected_size = [1920,1080] if os.environ.get("TRIAL_HD") == "1" else [1280,720]
    # Read the actual GPU captures. Logical screen coordinates can differ under XWayland scaling.
    screenshots = list(run.rglob("*.png"))
    assert screenshots, f"No screenshot produced for {case}"
    for screenshot in screenshots:
        with screenshot.open("rb") as png:
            assert png.read(16).startswith(b"\x89PNG\r\n\x1a\n")
            assert list(struct.unpack(">II", png.read(8))) == expected_size, screenshot
    assert resolution.get("scene",resolution.get("canvas")) == expected_size, resolution
    frames = result["frameMs"]
    if not frames or not all(math.isfinite(f) and f > 0 for f in frames):
        raise ValueError(f"{case} produced invalid frame intervals")
    assert 22 < sum(frames)/1000 < 26, (case, sum(frames)/1000)
    ordered = sorted(frames)
    def percentile(fraction):
        return round(ordered[math.ceil(len(ordered) * fraction) - 1], 2)
    row = {"run":run.name, "frames":len(frames), "seconds":round(sum(frames)/1000, 2),
           "fps":round(1000/statistics.mean(frames), 2), "p50ms":percentile(.5),
           "p95ms":percentile(.95), "p99ms":percentile(.99),
           "over33pct": round(100*sum(f > 1000/30 for f in frames)/len(frames), 2)}
    summary.append(row)
    (folder / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(row, flush=True)
    time.sleep(2)
