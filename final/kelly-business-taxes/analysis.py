import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

business = pd.read_csv("data/business_establishments.csv")
taxes = pd.read_csv("data/corporate_tax_rates.csv")

business = business.sort_values(["State", "Year"])

business["Growth_Rate"] = (
    business.groupby("State")["Establishments"]
    .pct_change() * 100
)

data = business.merge(taxes, on=["Year", "State"])

data.to_csv("data/combined_data.csv", index=False)

print(data.round(2).to_string(index=False))

# Summary statistics by state
summary = data.groupby("State").agg(
    Average_Tax_Rate=("Tax_Rate", "mean"),
    Average_Growth_Rate=("Growth_Rate", "mean"),
    Minimum_Growth=("Growth_Rate", "min"),
    Maximum_Growth=("Growth_Rate", "max")
)

print("\nSummary Statistics:")
print(summary.round(2).to_string())

# Pearson correlation
correlation = data["Tax_Rate"].corr(data["Growth_Rate"])

print("\nPearson Correlation:")
print(round(correlation, 4))

summary.to_csv("data/summary_statistics.csv")

# Graph 1: Annual business growth
plt.figure(figsize=(9, 5))

for state, group in data.groupby("State"):
    plt.plot(
        group["Year"],
        group["Growth_Rate"],
        marker="o",
        label=state
    )

plt.title("Annual Business Establishment Growth")
plt.xlabel("Year")
plt.ylabel("Growth Rate (%)")
plt.xticks([2020, 2021, 2022, 2023])
plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig("figures/annual_growth.png", dpi=200)
plt.close()

# Graph 2: Average growth by state
plt.figure(figsize=(9, 5))

bars = plt.bar(
    summary.index,
    summary["Average_Growth_Rate"],
    color=["steelblue", "seagreen", "darkorange"]
)

plt.bar_label(bars, fmt="%.2f%%", padding=3)
plt.title("Average Annual Business Growth (2020-2023)")
plt.ylabel("Average Growth Rate (%)")
plt.ylim(0, 6)
plt.tight_layout()
plt.savefig("figures/average_growth.png", dpi=200)
plt.close()

# Graph 3: Tax rates versus business growth
plt.figure(figsize=(9, 5))

for state, group in data.groupby("State"):
    plt.scatter(
        group["Tax_Rate"],
        group["Growth_Rate"],
        label=state,
        s=70
    )

x = data["Tax_Rate"]
y = data["Growth_Rate"]

slope, intercept = np.polyfit(x, y, 1)
line_x = np.linspace(x.min(), x.max(), 100)

plt.plot(
    line_x,
    slope * line_x + intercept,
    linestyle="--",
    color="gray",
    label="Trend line"
)

plt.title(f"Corporate Tax Rates vs. Business Growth (r = {correlation:.2f})")
plt.xlabel("Corporate Tax Rate (%)")
plt.ylabel("Business Growth Rate (%)")
plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig("figures/tax_vs_growth.png", dpi=200)
plt.close()

print("\nAll three graphs created successfully.")
