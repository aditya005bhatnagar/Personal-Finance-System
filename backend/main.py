
from fastapi import FastAPI

from database import engine, Base

# Import models
from models.users import User
from models.category import Category
from models.transaction import Transaction
from models.budget import Budget

app = FastAPI(
    title="Personal Finance System",
    description="Intelligent Personal Finance and Expense Prediction System",
    version="1.0.0"
)

# Create database tables
Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {
        "message": "Personal Finance System API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected"
    }
