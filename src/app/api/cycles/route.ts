import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const societyId = searchParams.get('societyId') || user.societyId

  const cycles = await prisma.maintenanceCycle.findMany({
    where: { societyId },
    include: {
      _count: { select: { payments: true } },
    },
    orderBy: { startDate: 'desc' },
  })

  return NextResponse.json({ cycles })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !['SOCIETY_ADMIN', 'TREASURER'].includes(user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  if (!user.societyId) {
    return NextResponse.json({ error: 'No society linked' }, { status: 403 })
  }

  const body = await request.json()
  const { name, startDate, endDate, amount, societyId } = body

  if (!name || !startDate || !endDate || !amount) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const cycle = await prisma.maintenanceCycle.create({
    data: {
      name,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      amount: parseFloat(amount),
      societyId: societyId || user.societyId,
    },
  })

  return NextResponse.json({ cycle }, { status: 201 })
}
