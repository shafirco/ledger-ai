from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth
from app.db.session import init_db
from app.db import models  # Import models to register them with Base

app = FastAPI(title="Ledger AI API")

# Initialize database (models must be imported first)
init_db()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
from app.api import expenses
app.include_router(expenses.router)
from app.api import receipts
app.include_router(receipts.router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}