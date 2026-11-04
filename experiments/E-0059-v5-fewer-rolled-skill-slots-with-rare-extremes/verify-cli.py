"""Verify saved seed choices by starting each through the actual offline text UI."""
import json
import subprocess
from pathlib import Path

experiment = Path(__file__).resolve().parent
game = experiment.parent.parent / "v5"
raw = experiment / "raw"
raw.mkdir(exist_ok=True)

for expected in json.loads((experiment / "samples/seeds.json").read_text())["results"]:
    seed = expected["seed"]
    save = game / "saves" / f"e0059-{seed}.json"
    output = []
    for command in [["new", "--seed", str(seed)], ["do", "m1"]]:
        result = subprocess.run(
            ["npm", "run", "-s", "cli", "--", *command, "--save", str(save), "--ai", "off"],
            cwd=game, text=True, capture_output=True, check=True,
        )
        output.append(result.stdout)
    state = json.loads(save.read_text())
    merc = state["roster"]["mercs"][0]
    assert state["seed"] == seed
    assert state["week"] == 1
    assert merc["star"] == 4
    assert merc["traits"] == expected["traits"]
    assert merc["battle"] == expected["battle"]
    assert {k: v["star"] for k, v in merc["skills"].items()} == expected["skills"]
    assert merc["skills"]["Two-handed"]["star"] == max(v["star"] for v in merc["skills"].values())
    assert all(name in output[-1] for name in ["Strong", "wolfkin", "man", "Two-handed"])
    (raw / f"cli-{seed}.txt").write_text("\n".join(output))
    save.unlink()  # Only the scratch save this script just created.
    print(f"{seed}: verified offline CLI starter and merc card")
