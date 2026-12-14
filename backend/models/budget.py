
from sqlalchemy import Column, Integer, Float, ForeignKey, String

from database import Base


class Budget(Base):
    __tablename__ = "budgets"

    budget_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)

    category_id = Column(
        Integer,
        ForeignKey("categories.category_id"),
        nullable=False
    )

    monthly_limit = Column(Float, nullable=False)

    month = Column(String(7), nullable=False)
