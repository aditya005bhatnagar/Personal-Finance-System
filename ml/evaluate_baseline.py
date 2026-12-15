
import os
import numpy as np
import pandas as pd

from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# --------------------------------------------------
# 1. Load monthly data
# --------------------------------------------------

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DATA_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "processed",
    "monthly_summary.csv"
)

df = pd.read_csv(DATA_PATH)

df["YearMonth"] = pd.to_datetime(df["YearMonth"])
df = df.sort_values("YearMonth").reset_index(drop=True)

# --------------------------------------------------
# 2. Create lag features
# --------------------------------------------------

df["Expense_Lag_1"] = df["Expense"].shift(1)
df["Expense_Lag_2"] = df["Expense"].shift(2)
df["Expense_Lag_3"] = df["Expense"].shift(3)

df = df.dropna().reset_index(drop=True)

# --------------------------------------------------
# 3. Chronological split
# --------------------------------------------------

split_index = len(df) - 12

test = df.iloc[split_index:].copy()

actual = test["Expense"]

# --------------------------------------------------
# 4. Baseline predictions
# --------------------------------------------------

previous_month = test["Expense_Lag_1"]

moving_average = test[
    ["Expense_Lag_1", "Expense_Lag_2", "Expense_Lag_3"]
].mean(axis=1)

# --------------------------------------------------
# 5. Load trained ML models
# --------------------------------------------------

import joblib

MODEL_DIR = os.path.join(BASE_DIR, "ml", "saved_models")

gradient_model = joblib.load(
    os.path.join(MODEL_DIR, "best_expense_model.pkl")
)

features = joblib.load(
    os.path.join(MODEL_DIR, "features.pkl")
)

# The saved best model is Gradient Boosting based on
# the previous evaluation. Its prediction features include Month.
# Recreate the Month feature for the test dataset.

test["Month"] = test["YearMonth"].dt.month

X_test = test[features]

gradient_predictions = gradient_model.predict(X_test)

# --------------------------------------------------
# 6. Evaluate all methods
# --------------------------------------------------

predictions = {
    "Previous Month": previous_month,
    "Three-Month Average": moving_average,
    "Gradient Boosting": gradient_predictions
}

results = []

for name, prediction in predictions.items():

    mae = mean_absolute_error(actual, prediction)

    rmse = np.sqrt(mean_squared_error(actual, prediction))

    r2 = r2_score(actual, prediction)

    results.append({
        "Method": name,
        "MAE": mae,
        "RMSE": rmse,
        "R2 Score": r2
    })

results_df = pd.DataFrame(results)

results_df = results_df.sort_values(
    by="MAE"
).reset_index(drop=True)

print("\n========== BASELINE COMPARISON ==========")
print(results_df.to_string(index=False))

print("\nBest method:", results_df.iloc[0]["Method"])
