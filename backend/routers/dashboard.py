
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, case

from database import SessionLocal
from models.transaction import Transaction
from models.category import Category

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/{user_id}")
def get_dashboard(user_id: int, db: Session = Depends(get_db)):

    # Total income
    total_income = db.query(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).filter(
        Transaction.user_id == user_id,
        func.lower(Transaction.transaction_type) == "income"
    ).scalar()

    # Total expenses
    total_expenses = db.query(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).filter(
        Transaction.user_id == user_id,
        func.lower(Transaction.transaction_type) == "expense"
    ).scalar()

    balance = float(total_income) - float(total_expenses)

    # Monthly income and expenses
    monthly_data = db.query(
        extract("year", Transaction.transaction_date).label("year"),
        extract("month", Transaction.transaction_date).label("month"),

        func.sum(
            case(
                (func.lower(Transaction.transaction_type) == "income",
                 Transaction.amount),
                else_=0
            )
        ).label("income"),

        func.sum(
            case(
                (func.lower(Transaction.transaction_type) == "expense",
                 Transaction.amount),
                else_=0
            )
        ).label("expense")

    ).filter(
        Transaction.user_id == user_id
    ).group_by(
        extract("year", Transaction.transaction_date),
        extract("month", Transaction.transaction_date)
    ).order_by(
        extract("year", Transaction.transaction_date),
        extract("month", Transaction.transaction_date)
    ).all()

    # Expense category breakdown
    category_data = db.query(
        Category.category_name,
        func.sum(Transaction.amount).label("total")
    ).join(
        Transaction,
        Transaction.category_id == Category.category_id
    ).filter(
        Transaction.user_id == user_id,
        func.lower(Transaction.transaction_type) == "expense"
    ).group_by(
        Category.category_name
    ).all()

    return {
        "user_id": user_id,
        "total_income": float(total_income),
        "total_expenses": float(total_expenses),
        "balance": balance,
        "savings": balance,

        "monthly_data": [
            {
                "year": int(row.year),
                "month": int(row.month),
                "income": float(row.income or 0),
                "expense": float(row.expense or 0)
            }
            for row in monthly_data
        ],

        "category_data": [
            {
                "name": row.category_name,
                "value": float(row.total)
            }
            for row in category_data
        ]
    }
