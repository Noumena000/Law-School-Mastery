"""Report lexical answer cues. This is screening, not an item validity test."""
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((ROOT / "data" / (name + ".json")).read_text(encoding="utf-8"))

def audit(name, items):
    unique = tied = 0
    positions = Counter()
    flagged = []
    for q in items:
        choices = q["choices"]
        key = q["answer"]
        assert isinstance(key, int) and 0 <= key < len(choices), q["id"]
        assert len(choices) == len(q["explanations"]), q["id"]
        lengths = [len(c.split()) for c in choices]
        positions[key] += 1
        if lengths[key] == max(lengths):
            if lengths.count(lengths[key]) == 1:
                unique += 1
                flagged.append(q["id"])
            else:
                tied += 1
    print(f"{name}: {len(items)} items; uniquely longest={unique} ({100*unique/len(items):.1f}%); tied longest={tied}; key positions={dict(sorted(positions.items()))}")
    print("Flagged IDs:", ", ".join(flagged))

for name in ("logical", "legacy-lr"):
    audit(name, read(name))
for name in ("reading", "legacy-rc"):
    audit(name, [q for p in read(name) for q in p["questions"]])
