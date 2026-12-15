
import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_DIR = os.path.join(BASE_DIR, "ml", "saved_models")
DATA_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "processed",
    "monthly_summary.csv"
)

# Load trained model and feature names
model = joblib.load(
    os.path.join(MODEL_DIR, "best_expense_model.pkl")
)

features = joblib.load(
    os.path.join(MODEL_DIR, "features.pkl")
)


def predict_next_month_expense():

    # Load historical monthly data
    df = pd.read_csv(DATA_PATH)

    df["YearMonth"] = pd.to_datetime(df["YearMonth"])
    df = df.sort_values("YearMonth").reset_index(drop=True)

    if len(df) < 3:
        raise ValueError("At least 3 months of data are required.")

    # Prepare prediction features
    latest = df.iloc[-1]

    input_data = {
        "Expense_Lag_1": df.iloc[-1]["Expense"],
        "Expense_Lag_2": df.iloc[-2]["Expense"],
        "Expense_Lag_3": df.iloc[-3]["Expense"],
        "Month": (latest["YearMonth"] + pd.DateOffset(months=1)).month
    }

    input_df = pd.DataFrame([input_data])[features]

    # Generate prediction
    prediction = model.predict(input_df)[0]

    return max(0, round(float(prediction), 2))


if __name__ == "__main__":

    predicted_expense = predict_next_month_expense()

    print("\n========== EXPENSE PREDICTION ==========")
    print("Predicted expense for next month:")
    print(f"₹{predicted_expense:,.2f}")
