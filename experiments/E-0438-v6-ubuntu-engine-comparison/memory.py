"""Sample the proportional memory of one app's Linux process group during a fight."""
import argparse
from pathlib import Path
import os
import subprocess
import time
import json

parser = argparse.ArgumentParser()
parser.add_argument("desktop", choices=["godot","web"])
parser.add_argument("output", type=Path)
args = parser.parse_args()
here = Path(__file__).resolve().parent
out = args.output.resolve()
out.mkdir(parents=True,exist_ok=False)
env = {**os.environ,"TRIAL_ASSETS": str(here / "raw/assets"), "TRIAL_QUALITY":"high", "TRIAL_INPUT":"keyboard",
       "TRIAL_OUT":str(out / "result.json")}
with (out / "console.txt").open("w") as log:
    command = ["bash",str(here / args.desktop / "run.sh")]
    if args.desktop == "godot" and os.environ.get("TRIAL_GODOT_BIN"):
        command = [os.path.abspath(os.environ["TRIAL_GODOT_BIN"]), "--windowed"]
    proc = subprocess.Popen(command,cwd=here / args.desktop,
                            env=env, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
    samples = []
    start = time.monotonic()
    try:
        while time.monotonic() - start < 160 and proc.poll() is None:
            time.sleep(2)
            # The first screenshot is taken during the warm-up fight.
            if not any(out.rglob("*.png")):
                continue
            pss = 0
            read = 0
            denied = 0
            for path in Path("/proc").glob("[0-9]*"):
                try:
                    if os.getpgid(int(path.name)) != proc.pid:
                        continue
                    for line in (path / "smaps_rollup").read_text().splitlines():
                        if line.startswith("Pss:"):
                            pss += int(line.split()[1])
                            read += 1
                            break
                except (ProcessLookupError, FileNotFoundError):
                    continue
                except PermissionError:
                    denied += 1
            if read:
                samples.append({"afterLaunchSec":round(time.monotonic()-start,1),
                                "pssMiB":round(pss/1024,1),"read":read,"denied":denied})
        proc.wait(timeout=5)
    finally:
        if proc.poll() is None:
            os.killpg(proc.pid,15)
    if proc.returncode:
        raise SystemExit(proc.returncode)
(out / "memory.json").write_text(json.dumps(samples,indent=2)+"\n")
print(samples)
