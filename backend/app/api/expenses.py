from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.db.session import get_db
from app.db.models import Expense, Account
from app.api.auth import get_current_user

router = APIRouter(prefix="/expenses", tags=["expenses"])

class ExpenseIn(BaseModel):
    amount: int
    description: str = ""

class ExpenseOut(BaseModel):
    id: int
    amount: int
    description: str
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedExpensesResponse(BaseModel):
    expenses: List[ExpenseOut]
    total: int
    page: int
    limit: int
    has_more: bool


@router.post("/", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(expense: ExpenseIn, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    account = db.query(Account).filter(Account.user_id == current_user.id).first()
    if not account:
        raise HTTPException(status_code=400, detail="Account not found")
    item = Expense(account_id=account.id, amount=expense.amount, description=expense.description)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/", response_model=PaginatedExpensesResponse)
def list_expenses(
    page: int = Query(1, ge=1, description="Page number (starts from 1)"),
    limit: int = Query(15, ge=1, le=100, description="Number of items per page"),
    db: Session = Depends(get_db), 
    current_user=Depends(get_current_user)
):
    account = db.query(Account).filter(Account.user_id == current_user.id).first()
    if not account:
        return PaginatedExpensesResponse(
            expenses=[],
            total=0,
            page=page,
            limit=limit,
            has_more=False
        )
    
    # Calculate offset
    offset = (page - 1) * limit
    
    # Get total count
    total = db.query(Expense).filter(Expense.account_id == account.id).count()
    
    # Get paginated expenses
    expenses = (
        db.query(Expense)
        .filter(Expense.account_id == account.id)
        .order_by(Expense.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    
    has_more = offset + len(expenses) < total
    
    return PaginatedExpensesResponse(
        expenses=expenses,
        total=total,
        page=page,
        limit=limit,
        has_more=has_more
    )


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    account = db.query(Account).filter(Account.user_id == current_user.id).first()
    if not account:
        raise HTTPException(status_code=400, detail="Account not found")
    
    expense = db.query(Expense).filter(
        Expense.id == expense_id,
        Expense.account_id == account.id
    ).first()
    
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    
    db.delete(expense)
    db.commit()
    return None
