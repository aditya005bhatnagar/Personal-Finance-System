
import pandas as pd

# Load dataset
df = pd.read_csv("dataset/raw/Personal_Finance_Dataset.csv")

# Convert Date column into datetime format
df["Date"] = pd.to_datetime(df["Date"], errors="coerce")

print("\n========== DATE RANGE ==========")
print("Start Date:", df["Date"].min())
print("End Date:", df["Date"].max())

print("\n========== TRANSACTION TYPE DISTRIBUTION ==========")
print(df["Type"].value_counts())

print("\n========== CATEGORY DISTRIBUTION ==========")
print(df["Category"].value_counts())

print("\n========== TOTAL INCOME AND EXPENSE ==========")
print(df.groupby("Type")["Amount"].agg(["count", "sum", "mean"]))

print("\n========== CATEGORY-WISE AMOUNT ==========")
print(
    df.groupby(["Type", "Category"])["Amount"]
    .sum()
    .round(2)
)

# Monthly analysis
df["Month"] = df["Date"].dt.to_period("M")

monthly_data = df.pivot_table(
    index="Month",
    columns="Type",
    values="Amount",
    aggfunc="sum",
    fill_value=0
)

print("\n========== MONTHLY INCOME AND EXPENSE ==========")
print(monthly_data.to_string())

# Save monthly analysis
monthly_data.to_csv("dataset/processed/monthly_summary.csv")

print("\nMonthly summary saved successfully!")


# Check category and transaction type consistency
print("\n========== CATEGORY VS TYPE ==========")

category_type = pd.crosstab(
    df["Category"],
    df["Type"]
)

print(category_type)

print("\n========== INVALID OR UNUSUAL AMOUNTS ==========")
print("Zero or negative amounts:", (df["Amount"] <= 0).sum())

print("\n========== TRANSACTION DATE CHECK ==========")
print("Invalid dates:", df["Date"].isna().sum())

print("\n========== CATEGORY-WISE AVERAGE AMOUNT ==========")
print(
    df.groupby(["Category", "Type"])["Amount"]
    .mean()
    .round(2)
)
