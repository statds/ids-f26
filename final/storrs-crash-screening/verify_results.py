"""Run with Python 3 to check the principal slide results."""
import csv
from pathlib import Path

data = Path(__file__).resolve().parent / "data"

def read(name):
    with (data / name).open(encoding="utf-8-sig") as stream:
        return list(csv.DictReader(stream))

cells = read("grid-counts.csv")
def leaders(period):
    cutoff = sorted((int(r[period]) for r in cells), reverse=True)[9]
    return {r["cell"] for r in cells if int(r[period]) >= cutoff}

early = leaders("early")
assert len(early) == 11 and len(early & leaders("late")) == 9
assert sum(int(r["late"]) for r in cells if r["cell"] in early) == 273
assert sum(int(r["late"]) for r in cells) == 785
assert sum(int(r["late"]) + int(r["early"]) for r in cells) == 1808
sections = read("ct195-segment-audit.csv")
def crashes(r, last):
    return sum(int(r[f"crashes_{y}"]) for y in range(2021, last + 1))

assert len(sections) == 118
for row in sections:
    miles = sum(int(row[f"AADT_{year}"]) * (366 if year == 2024 else 365)
                for year in range(2021, 2025)) * float(row["miles"])
    assert abs(miles - float(row["vehicle_miles_4y"])) <= 0.501

def rate(r):
    return crashes(r, 2024) * 1_000_000 / float(r["vehicle_miles_4y"])

leader = max(sections, key=lambda r: crashes(r, 2024))
highest = max(sections, key=rate)
assert leader["nearest_cross_street"] == "Middle Turnpike"
assert highest["nearest_cross_street"] == "Bolton Road"
assert (crashes(leader, 2024), crashes(highest, 2024)) == (18, 5)
assert (round(rate(leader), 2), round(rate(highest), 2)) == (1.78, 12.33)
print("Verified grid recurrence, 118 section exposures and both rankings.")
