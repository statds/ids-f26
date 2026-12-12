"""Run with Python 3 to check the principal slide results."""
import csv
import json
import math
import re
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

def from_site(filename, key):
    source = Path(__file__).parent / "atlas" / filename
    js = source.read_text(encoding="utf-8")
    start = re.search(r"const " + key + r"\s*=\s*", js).end()
    return json.JSONDecoder().raw_decode(js[start:])[0]


hourly = from_site("time-lens.js", "counts")
assert len(hourly) == 24 and sum(hourly) == 1808
assert max(hourly) == hourly[17] == 159
total = sum(crashes(r, 2024) for r in sections)
miles = sum(int(r["vehicle_miles_4y"]) for r in sections)
assert (total, miles) == (250, 159124715)
assert math.isclose(
    from_site("segments.js", "corridorReferenceRate"), total * 1e6 / miles
)
display = from_site("segments.js", "corridorSections")
eligible = {
    r["label"]: r for r in sections
    if crashes(r, 2025) >= 3 and sum(
        int(r[f"crashes_{y}"]) > 0 for y in range(2021, 2026)
    ) >= 2
}
assert len(eligible) == len(display) == 41
assert set(eligible) == {s["label"] for s in display}
for s in display:
    row = eligible[s["label"]]
    assert s["total"] == crashes(row, 2025)
    assert s["matched4"] == crashes(row, 2024)
    assert s["harm"] == int(row["harm_5y"])
    assert s["aadt"] == int(row["AADT_2024"])
    assert math.isclose(s["rate"], rate(row), rel_tol=1e-6)
print("Verified grid recurrence, 118 sections, 41 map rates and hourly totals.")
