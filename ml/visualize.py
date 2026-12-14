
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Load cleaned dataset
df = pd.read_csv("dataset/processed/cleaned_transactions.csv")

# Load monthly summary
monthly = pd.read_csv("dataset/processed/monthly_summary.csv")

sns.set_theme(style="whitegrid")

# ---------------------------------
# 1. Income vs Expense
# ---------------------------------

totals = df.groupby("Type")["Amount"].sum()

plt.figure(figsize=(8, 5))
sns.barplot(x=totals.index, y=totals.values)

plt.title("Total Income vs Expenses")
plt.xlabel("Transaction Type")
plt.ylabel("Amount")
plt.tight_layout()
plt.savefig("dataset/processed/income_vs_expense.png")
plt.show()

# ---------------------------------
# 2. Category-wise Expenses
# ---------------------------------

expenses = df[df["Type"] == "Expense"]

category_totals = (
    expenses.groupby("Category")["Amount"]
    .sum()
    .sort_values(ascending=False)
)

plt.figure(figsize=(10, 6))
sns.barplot(
    x=category_totals.values,
    y=category_totals.index
)

plt.title("Category-wise Expenses")
plt.xlabel("Total Amount")
plt.ylabel("Category")
plt.tight_layout()
plt.savefig("dataset/processed/category_expenses.png")
plt.show()

# ---------------------------------
# 3. Monthly Expense Trend
# ---------------------------------

plt.figure(figsize=(12, 5))

sns.lineplot(
    data=monthly,
    x="YearMonth",
    y="Expense",
    marker="o"
)

plt.title("Monthly Expense Trend (2020-2024)")
plt.xlabel("Month")
plt.ylabel("Total Expenses")

plt.xticks(rotation=90)
plt.tight_layout()
plt.savefig("dataset/processed/monthly_expense_trend.png")
plt.show()

# ---------------------------------
# 4. Monthly Income vs Expenses
# ---------------------------------

plt.figure(figsize=(12, 5))

plt.plot(
    monthly["YearMonth"],
    monthly["Income"],
    label="Income",
    marker="o"
)

plt.plot(
    monthly["YearMonth"],
    monthly["Expense"],
    label="Expense",
    marker="o"
)

plt.title("Monthly Income vs Expenses")
plt.xlabel("Month")
plt.ylabel("Amount")
plt.legend()

plt.xticks(rotation=90)
plt.tight_layout()
plt.savefig("dataset/processed/monthly_income_expense.png")
plt.show()

print("All visualizations created successfully!")
