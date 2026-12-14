
import pandas as pd
from pathlib import Path

# File paths
raw_path = Path("dataset/raw/Personal_Finance_Dataset.csv")
output_dir = Path("dataset/processed")

output_dir.mkdir(parents=True, exist_ok=True)

# Load original dataset
df = pd.read_csv(raw_path)

# Convert data types
df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
df["Amount"] = pd.to_numeric(df["Amount"], errors="coerce")

# Remove invalid records
df = df.dropna(subset=["Date", "Amount", "Category", "Type"])

# Remove duplicate records
df = df.drop_duplicates()

# Keep only valid positive transaction amounts
df = df[df["Amount"] > 0]

# Sort transactions chronologically
df = df.sort_values("Date").reset_index(drop=True)

# Add useful date features
df["Year"] = df["Date"].dt.year
df["Month"] = df["Date"].dt.month
df["YearMonth"] = df["Date"].dt.to_period("M").astype(str)

# Save cleaned transaction dataset
df.to_csv(
    output_dir / "cleaned_transactions.csv",
    index=False
)

# Create monthly income and expense summary
monthly = df.pivot_table(
    index="YearMonth",
    columns="Type",
    values="Amount",
    aggfunc="sum",
    fill_value=0
).reset_index()

# Ensure both columns exist
for col in ["Income", "Expense"]:
    if col not in monthly.columns:
        monthly[col] = 0

monthly["Net_Savings"] = monthly["Income"] - monthly["Expense"]

monthly.to_csv(
    output_dir / "monthly_summary.csv",
    index=False
)

print("DATA PREPARATION COMPLETED")
print("--------------------------------")
print("Total cleaned records:", len(df))
print("Total monthly records:", len(monthly))
print("\nCleaned dataset preview:")
print(df.head())

print("\nMonthly summary preview:")
print(monthly.head())

print("\nFiles saved successfully!")
