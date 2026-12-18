
from fastapi import FastAPI
from database import engine, Base
from routers.predictions import router as predictions_router
from routers.dashboard import router as dashboard_router
from routers.transactions import router as transactions_router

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
app.include_router(predictions_router)
app.include_router(dashboard_router)
app.include_router(transactions_router)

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
