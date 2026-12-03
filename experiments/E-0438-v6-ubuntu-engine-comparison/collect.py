"""Summarize the final two series and the separately sampled process-group memory."""
import json
from pathlib import Path
from statistics import median

here = Path(__file__).resolve().parent
raw = here / "raw"
records = []
for series in ("final", "fullhd"):
    rows = json.loads((raw / series / "summary.json").read_text())
    for row in rows:
        detail = json.loads((raw / series / row["run"] / "result.json").read_text())
        godot = "renderer" in detail
        state = detail["endState"]
        beats = detail["beatCoverage"] if godot else detail["beats"]
        records.append({
            "series": series, **row,
            "size": detail["resolution"]["scene" if godot else "drawingBuffer"],
            "gpu":detail["renderer"]["adapterName"] if godot else detail["gpu"]["webgl"]["unmaskedRenderer"],
            "particles": detail["particleBudget"], "beatsSeen": len(beats),
            "endWeekGoldFood":[state[k] for k in ("week","gold","food")],
        })
memory = {}
for desktop in ("godot","web"):
    path = raw / f"memory-{desktop}" / "memory.json"
    samples = json.loads(path.read_text())
    samples = [s for s in samples if 15 <= s["afterLaunchSec"] <= 35]
    memory[desktop] = {"pssMedianMiB":median(s["pssMiB"] for s in samples), "count":len(samples),
                       "maxUnreadableProcesses":max(s["denied"] for s in samples)}
result = {"runs": records, "processGroupMemory": memory}
(here / "samples/measurements.json").write_text(json.dumps(result, indent=2)+"\n")
