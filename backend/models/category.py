
from sqlalchemy import Column, Integer, String

from database import Base


class Category(Base):
    __tablename__ = "categories"

    category_id = Column(Integer, primary_key=True, index=True)

    category_name = Column(String(100), unique=True, nullable=False)

    category_type = Column(String(20), nullable=False)
