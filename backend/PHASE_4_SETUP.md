# Phase 4 - Receipt Upload & OCR Setup Instructions

## Installation Required

### 1. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Install Tesseract OCR

#### On Windows:
1. Download Tesseract installer from: https://github.com/UB-Mannheim/tesseract/wiki
2. Install to default location (C:\Program Files\Tesseract-OCR)
3. Add to PATH or update `ocr_service.py` if needed

#### On macOS:
```bash
brew install tesseract
```

#### On Ubuntu/Debian:
```bash
sudo apt update
sudo apt install tesseract-ocr
```

#### On Docker/Linux:
```bash
apt-get update && apt-get install -y tesseract-ocr
```

### 3. Database Migration
The database will automatically create new tables on next startup:
- `receipts` table for storing receipt metadata
- `receipt_id` column added to `expenses` table

## What's Been Implemented

### ✅ Backend Features

1. **Receipt Model** (`app/db/models.py`)
   - Stores receipt filename, file path, and OCR text
   - Links to user's account for security
   - Optional relationship with expenses

2. **OCR Service** (`app/services/ocr_service.py`)
   - Tesseract OCR integration with image preprocessing
   - Amount extraction using regex patterns
   - Support for multiple currency formats ($, €, £)
   - Image optimization for better OCR accuracy

3. **Receipt API** (`app/api/receipts.py`)
   - `POST /receipts/upload` - Upload and process receipts
   - `GET /receipts/` - List user's receipts
   - `DELETE /receipts/{id}` - Delete receipt and associated expenses
   - File validation and secure storage in `uploads/` directory

4. **Automatic Expense Creation**
   - Extracts amount from OCR text (best effort)
   - Creates expense with "Receipt upload" description  
   - Links expense to receipt for future reference
   - Handles cases where no amount is found

### ✅ Frontend Features

1. **Receipt Upload Page** (`/dashboard/upload`)
   - Drag & drop file upload interface
   - Image preview before processing
   - Real-time OCR processing with loading states
   - Success page showing extracted text and created expense
   - Smooth animations and error handling

2. **Receipt Management** (`/dashboard/receipts`)
   - Grid view of all uploaded receipts
   - OCR text preview for each receipt
   - Delete functionality with confirmation dialog
   - Responsive card-based layout

3. **Dashboard Integration**
   - New action cards for "Upload Receipt" and "Manage Receipts"
   - Seamless navigation between all features
   - Consistent visual design with existing UI

4. **API Integration** (`frontend/services/api.ts`)
   - TypeScript interfaces for all receipt operations
   - Error handling and response validation
   - FormData support for file uploads

## Key Features

### 🔍 **OCR Processing**
- **Image Preprocessing**: Contrast/sharpness enhancement, grayscale conversion
- **Smart Text Extraction**: Custom Tesseract configuration for receipts
- **Amount Detection**: Multiple currency patterns and total extraction
- **Error Handling**: Graceful fallbacks when OCR fails

### 💰 **Expense Creation**
- **Automatic Amount Detection**: Finds largest reasonable amount in text
- **Currency Support**: Handles $, €, £ and other symbols
- **Safe Ranges**: Only processes amounts between $0.01 - $10,000
- **Fallback Handling**: Creates receipt record even if no amount found

### 🗃️ **File Management**
- **Secure Storage**: Files stored in `backend/uploads/` directory
- **Unique Filenames**: UUID-based naming prevents conflicts
- **File Validation**: Type checking and size limits (10MB max)
- **Cleanup on Deletion**: Physical files removed when receipt deleted

### 🎨 **User Experience**
- **Drag & Drop**: Intuitive file upload interface
- **Live Preview**: See image before processing
- **Progress Feedback**: Loading states during OCR processing
- **Success Celebration**: Animated confirmation with results
- **Error Recovery**: Clear error messages and retry options

## Usage Flow

1. **Upload Receipt**:
   - Navigate to `/dashboard/upload`
   - Drag receipt image or click to browse
   - Preview image and click "Upload & Process"
   - View OCR results and created expense

2. **Manage Receipts**:
   - Navigate to `/dashboard/receipts` 
   - View all uploaded receipts in grid
   - See OCR text previews
   - Delete receipts with confirmation

3. **Integration with Expenses**:
   - Receipts automatically create expenses
   - View receipt-created expenses in `/dashboard/expenses`
   - Delete receipt removes associated expense

## Configuration

### OCR Settings (`app/services/ocr_service.py`):
- **Language**: English (`lang='eng'`)
- **Character Whitelist**: Numbers, letters, currency symbols
- **Image Processing**: Contrast enhancement, noise reduction
- **Amount Patterns**: Configurable regex for different formats

### File Storage:
- **Directory**: `backend/uploads/`
- **Max Size**: 10MB per file
- **Supported Formats**: All image types (JPEG, PNG, GIF, etc.)
- **Security**: Files isolated to uploads directory

### Database:
- **Receipt Storage**: Metadata only (filename, path, OCR text)
- **Expense Linking**: Optional foreign key relationship
- **User Security**: All receipts scoped to user's account

## Error Handling

### Backend:
- **OCR Failures**: Graceful degradation, stores receipt without text
- **File Errors**: Cleanup on failure, detailed error messages
- **Database Errors**: Transaction rollback, consistent state
- **Invalid Files**: Type/size validation with helpful messages

### Frontend:
- **Upload Errors**: Clear user feedback and retry options
- **Network Issues**: Timeout handling and retry mechanisms
- **Validation**: Client-side file checking before upload
- **State Management**: Consistent loading and error states

## Security

- **Authentication**: All endpoints require valid JWT tokens
- **User Isolation**: Receipts scoped to user's account only
- **File Validation**: Type and size checking prevents malicious uploads
- **Path Security**: UUID filenames prevent directory traversal
- **Cleanup**: Orphaned files cleaned up on errors

Phase 4 is now complete with full receipt upload, OCR processing, and expense creation functionality!
