import os
import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.session import get_db
from app.db.models import Receipt, Account, Expense
from app.api.auth import get_current_user
from app.services.ocr_service import OCRService

router = APIRouter(prefix="/receipts", tags=["receipts"])

# Initialize OCR service
ocr_service = OCRService()

# Pydantic models
class ReceiptResponse(BaseModel):
    id: int
    filename: str
    ocr_text: Optional[str]
    created_at: datetime
    
    model_config = {"from_attributes": True}

class ReceiptUploadResponse(BaseModel):
    receipt: ReceiptResponse
    expense: Optional[dict]
    message: str

# Ensure uploads directory exists
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=ReceiptUploadResponse)
async def upload_receipt(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Upload a receipt image, process with OCR, and create an expense
    """
    # Get user's account
    account = db.query(Account).filter(Account.user_id == current_user.id).first()
    if not account:
        raise HTTPException(status_code=400, detail="Account not found")
    
    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="File must be an image (JPEG, PNG, GIF, etc.)"
        )
    
    try:
        # Generate unique filename
        file_extension = os.path.splitext(file.filename or "image.jpg")[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Save uploaded file
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
        
        # Process with OCR
        ocr_text, extracted_amount = ocr_service.process_receipt(file_path)
        
        # Create receipt record
        receipt = Receipt(
            account_id=account.id,
            filename=file.filename or "receipt.jpg",
            file_path=file_path,
            ocr_text=ocr_text
        )
        db.add(receipt)
        db.flush()  # Get the receipt ID
        
        # Create expense if amount was extracted
        expense_data = None
        if extracted_amount and extracted_amount > 0:
            # Convert to cents for storage
            amount_cents = int(extracted_amount * 100)
            
            expense = Expense(
                account_id=account.id,
                receipt_id=receipt.id,
                amount=amount_cents,
                description="Receipt upload"
            )
            db.add(expense)
            db.flush()
            
            expense_data = {
                "id": expense.id,
                "amount": amount_cents,
                "description": expense.description,
                "created_at": expense.created_at.isoformat()
            }
        
        db.commit()
        
        message = "Receipt uploaded successfully"
        if expense_data:
            message += f" and expense created for ${extracted_amount:.2f}"
        else:
            message += " but no expense amount could be extracted"
        
        return ReceiptUploadResponse(
            receipt=ReceiptResponse.model_validate(receipt),
            expense=expense_data,
            message=message
        )
        
    except Exception as e:
        db.rollback()
        # Clean up file if it was created
        if 'file_path' in locals() and os.path.exists(file_path):
            os.remove(file_path)
        
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process receipt: {str(e)}"
        )

@router.get("/", response_model=list[ReceiptResponse])
def list_receipts(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    List all receipts for the current user
    """
    account = db.query(Account).filter(Account.user_id == current_user.id).first()
    if not account:
        return []
    
    receipts = (
        db.query(Receipt)
        .filter(Receipt.account_id == account.id)
        .order_by(Receipt.created_at.desc())
        .all()
    )
    
    return receipts

@router.delete("/{receipt_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_receipt(
    receipt_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Delete a receipt and its associated expenses
    """
    account = db.query(Account).filter(Account.user_id == current_user.id).first()
    if not account:
        raise HTTPException(status_code=400, detail="Account not found")
    
    # Get receipt
    receipt = db.query(Receipt).filter(
        Receipt.id == receipt_id,
        Receipt.account_id == account.id
    ).first()
    
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    
    try:
        # Delete associated expenses
        db.query(Expense).filter(Expense.receipt_id == receipt_id).delete()
        
        # Delete receipt record
        db.delete(receipt)
        
        # Delete physical file
        if os.path.exists(receipt.file_path):
            os.remove(receipt.file_path)
        
        db.commit()
        return None
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete receipt: {str(e)}"
        )

