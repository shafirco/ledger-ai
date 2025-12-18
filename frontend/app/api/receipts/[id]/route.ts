import { NextRequest, NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// DELETE /api/receipts/[id] - Delete receipt
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = request.cookies.get('token')?.value
  
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/receipts/${params.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to delete receipt' }, { status: response.status })
    }
    
    return NextResponse.json({ success: true }, { status: 204 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete receipt' }, { status: 500 })
  }
}
