
from fastapi import APIRouter, HTTPException
import sys
import os

# Add project root to Python path
BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.dirname(os.path.abspath(__file__))
    )
)

sys.path.append(BASE_DIR)

from ml.predict_expense import predict_next_month_expense

router = APIRouter(
    prefix="/predictions",
    tags=["Expense Predictions"]
)


@router.get("/next-month")
def predict_next_month():

    try:
        prediction = predict_next_month_expense()

        return {
            "predicted_expense": prediction,
            "currency": "INR",
            "model": "Gradient Boosting"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
