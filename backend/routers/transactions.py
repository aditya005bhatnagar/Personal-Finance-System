
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.transaction import Transaction
from models.category import Category
from pydantic import BaseModel, Field
from datetime import date
from typing import Literal

router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"]
)
class TransactionCreate(BaseModel):
    user_id: int
    category_id: int
    amount: float = Field(gt=0)
    transaction_type: Literal["income", "expense"]
    description: str | None = None
    transaction_date: date


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/{user_id}")
def get_transactions(user_id: int, db: Session = Depends(get_db)):

    transactions = db.query(
        Transaction,
        Category.category_name
    ).join(
        Category,
        Transaction.category_id == Category.category_id
    ).filter(
        Transaction.user_id == user_id
    ).order_by(
        Transaction.transaction_date.desc()
    ).all()

    return [
        {
            "transaction_id": transaction.transaction_id,
            "user_id": transaction.user_id,
            "category_id": transaction.category_id,
            "category_name": category_name,
            "amount": transaction.amount,
            "transaction_type": transaction.transaction_type,
            "description": transaction.description,
            "transaction_date": transaction.transaction_date.isoformat()
        }
        for transaction, category_name in transactions
    ]

@router.post("/")
def add_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db)
):
    # Check whether the category exists
    category = db.query(Category).filter(
        Category.category_id == transaction_data.category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Check whether category type matches transaction type
    if category.category_type.lower() != transaction_data.transaction_type:
        raise HTTPException(
            status_code=400,
            detail="Category type does not match transaction type"
        )

    # Create transaction
    new_transaction = Transaction(
        user_id=transaction_data.user_id,
        category_id=transaction_data.category_id,
        amount=transaction_data.amount,
        transaction_type=transaction_data.transaction_type,
        description=transaction_data.description,
        transaction_date=transaction_data.transaction_date
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return {
        "message": "Transaction added successfully",
        "transaction_id": new_transaction.transaction_id
    }
    

@router.get("/categories/all")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).order_by(
        Category.category_name
    ).all()

    return [
        {
            "category_id": category.category_id,
            "category_name": category.category_name,
            "category_type": category.category_type
        }
        for category in categories
    ]


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    transaction = db.query(Transaction).filter(
        Transaction.transaction_id == transaction_id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    db.delete(transaction)
    db.commit()

    return {
        "message": "Transaction deleted successfully",
        "transaction_id": transaction_id
    }
