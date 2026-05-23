import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const societyId = searchParams.get('societyId') || user.societyId

  const blocks = await prisma.block.findMany({
    where: { societyId },
    include: {
      _count: { select: { flats: true } },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json({ blocks })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { name, societyId } = body

  if (!name) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const targetSocietyId = societyId || user.societyId

  const block = await prisma.block.create({
    data: { name, societyId: targetSocietyId },
  })

  return NextResponse.json({ block }, { status: 201 })
}
