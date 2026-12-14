
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy import DateTime

from database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    transaction_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)

    category_id = Column(
        Integer,
        ForeignKey("categories.category_id"),
        nullable=False
    )

    amount = Column(Float, nullable=False)

    transaction_type = Column(String(20), nullable=False)

    description = Column(String(255))

    transaction_date = Column(Date, nullable=False)

    created_at = Column(DateTime, server_default=func.now())
