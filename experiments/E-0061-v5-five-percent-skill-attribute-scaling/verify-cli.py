"""Read the actual offline merc card with the new skill factor."""
import subprocess
from pathlib import Path

experiment = Path(__file__).resolve().parent
game = experiment.parent.parent / "v5"
raw = experiment / "raw"
raw.mkdir(exist_ok=True)
save = game / "saves/e0061-179772.json"
outputs = []
for command in [["new", "--seed", "179772"], ["do", "m1"]]:
    result = subprocess.run(
        ["npm", "run", "-s", "cli", "--", *command, "--save", str(save), "--ai", "off"],
        cwd=game, text=True, capture_output=True, check=True,
    )
    outputs.append(result.stdout)
(raw / "cli-179772.txt").write_text("\n".join(outputs))
card = outputs[-1]
line = next(line for line in card.splitlines() if "Two-handed" in line and "works at" in line)
assert "works at 1.3 with STR 15" in line, line
print(line)
save.unlink()
