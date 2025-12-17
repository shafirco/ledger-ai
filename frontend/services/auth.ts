const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export interface RegisterData {
  email: string
  password: string
  name: string
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Registration failed')
  }
  
  const result = await response.json()
  
  // Store token in HttpOnly cookie via API route
  await fetch('/api/auth/set-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ token: result.access_token }),
  })
  
  return result
}

export async function login(data: LoginData): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Login failed')
  }
  
  const result = await response.json()
  
  // Store token in HttpOnly cookie via API route
  await fetch('/api/auth/set-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ token: result.access_token }),
  })
  
  return result
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/remove-token', {
    method: 'POST',
    credentials: 'include',
  })
}

export async function getCurrentUser() {
  const response = await fetch('/api/auth/me', {
    credentials: 'include',
  })
  if (!response.ok) {
    throw new Error('Failed to get user')
  }
  return response.json()
}
