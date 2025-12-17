import { NextRequest, NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function GET(request: NextRequest) {
  const allCookies = request.cookies.getAll()
  const token = request.cookies.get('token')?.value
  
  console.log('All cookies:', allCookies)
  console.log('Token from cookie:', token ? 'Token exists' : 'No token')
  
  if (!token) {
    // מחזיר את כל ה-cookies לבדיקה
    return NextResponse.json({ cookies: allCookies, error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    console.log('Calling backend with token:', token.substring(0, 20) + '...')
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

