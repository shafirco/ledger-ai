import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const { token } = await request.json()
  
  console.log('set-token: Received token:', token ? 'Token received' : 'No token')
  
  const response = NextResponse.json({ success: true })
  response.cookies.set('token', token, {
    // httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 30, // 30 minutes
    path: '/',
  })
  
  console.log('set-token: Cookie set, value:', response.cookies.get('token')?.value ? 'Cookie has value' : 'Cookie empty')
  
  return response
}

