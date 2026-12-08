import pandas as pd
import zipfile

states = {
    "09000": "Connecticut",
    "34000": "New Jersey",
    "36000": "New York"
}

rows = []

for year in range(2019, 2024):
    with zipfile.ZipFile(f"data/{year}_annual.zip") as z:
        for code, state in states.items():
            filename = next(
                f for f in z.namelist()
                if f.split("/")[-1].startswith(f"{year}.annual {code}")
                and f.endswith(".csv")
            )

            with z.open(filename) as file:
                df = pd.read_csv(file, dtype={"industry_code": str})

            selected = df[
                (df["own_code"] == 5) &
                (df["industry_code"] == "10")
            ]

            assert len(selected) == 1, (year, state)

            rows.append({
                "Year": year,
                "State": state,
                "Establishments": int(
                    selected["annual_avg_estabs_count"].iloc[0]
                )
            })

result = pd.DataFrame(rows)
result.to_csv("data/business_establishments.csv", index=False)

print(result.to_string(index=False))
