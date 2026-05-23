import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const blockId = searchParams.get('blockId')
  const societyId = searchParams.get('societyId') || user.societyId

  const flats = await prisma.flat.findMany({
    where: blockId ? { blockId } : { block: { societyId } },
    include: {
      block: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
      _count: { select: { payments: true } },
    },
    orderBy: [{ block: { name: 'asc' } }, { flatNumber: 'asc' }],
  })

  return NextResponse.json({ flats })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !['SOCIETY_ADMIN', 'TREASURER'].includes(user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { flatNumber, floor, blockId, maintenance, ownerName, ownerPhone } = body

  if (!flatNumber || !blockId || !ownerName) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const flat = await prisma.flat.create({
    data: {
      flatNumber,
      floor: floor || 0,
      blockId,
      maintenance: maintenance || 0,
      ownerName,
      ownerPhone: ownerPhone || '',
    },
  })

  return NextResponse.json({ flat }, { status: 201 })
}
