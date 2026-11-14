# E-0215 round 5: the recruit prompt's example table, from gold-lines-v2.json (the gold standard): each of the 30 main greetings and
# card lines with its Persona and archetypes, plus the designer's own Erik line. The prompt deals three greetings and two card lines
# from Personas that share no archetype with the unit's six (v5/src/ai/prompts/recruit.ts).
#   python3 experiments/E-0215-…/scripts/gold_samples.py
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "v5", "src", "ai", "prompts", "gold-samples.json")
d = json.load(open(os.path.join(HERE, "..", "gold-lines-v2.json")))
rows = [{"id": r["id"], "persona": r["persona"], "archetypes": r["archetypes"], "greeting": r["greeting"], "card": r["card"]} for r in d["lines"]]
rows.append({"id": "erik", "persona": "Friendly farmer", "archetypes": [], "greeting": "Name's Erik. Hear ya looking for someone good with plants?", "card": None})
with open(OUT, "w") as f:
    json.dump(rows, f, indent=1, ensure_ascii=False)
    f.write("\n")
print(f"{len(rows)} rows -> {os.path.relpath(OUT)}")
