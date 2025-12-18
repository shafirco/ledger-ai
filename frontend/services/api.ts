const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function healthCheck() {
  const response = await fetch(`${API_BASE_URL}/health`)
  if (!response.ok) throw new Error('Health check failed')
  return response.json()
}

export interface ExpenseIn {
  amount: number
  description?: string
}

export interface ExpenseOut {
  id: number
  amount: number
  description: string
  created_at: string
}

export interface PaginatedExpensesResponse {
  expenses: ExpenseOut[]
  total: number
  page: number
  limit: number
  has_more: boolean
}

export async function addExpense(expense: ExpenseIn): Promise<ExpenseOut> {
  const response = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(expense),
  });
  if (!response.ok) throw new Error('Failed to add expense');
  return response.json();
}

export async function getExpenses(page: number = 1, limit: number = 15): Promise<PaginatedExpensesResponse> {
  const response = await fetch(`/api/expenses?page=${page}&limit=${limit}`, {
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to get expenses');
  return response.json();
}

export async function deleteExpense(expenseId: number): Promise<void> {
  const response = await fetch(`/api/expenses/${expenseId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to delete expense');
}

// Receipt interfaces and functions
export interface ReceiptOut {
  id: number
  filename: string
  ocr_text?: string
  created_at: string
}

export interface ReceiptUploadResponse {
  receipt: ReceiptOut
  expense?: {
    id: number
    amount: number
    description: string
    created_at: string
  }
  message: string
}

export async function uploadReceipt(file: File): Promise<ReceiptUploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/receipts', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to upload receipt')
  }
  
  return response.json()
}

export async function getReceipts(): Promise<ReceiptOut[]> {
  const response = await fetch('/api/receipts', {
    credentials: 'include',
  })
  
  if (!response.ok) throw new Error('Failed to get receipts')
  return response.json()
}

export async function deleteReceipt(receiptId: number): Promise<void> {
  const response = await fetch(`/api/receipts/${receiptId}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  
  if (!response.ok) throw new Error('Failed to delete receipt')
}
