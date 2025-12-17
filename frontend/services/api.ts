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
