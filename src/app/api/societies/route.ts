import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const user = await getCurrentUser()

  const societies = await prisma.society.findMany({
    include: {
      _count: { select: { users: true, blocks: true, cycles: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (user && (user.role === 'SUPER_ADMIN' || hasPermission(user.role, ['SUPER_ADMIN']))) {
    return NextResponse.json({ societies })
  }

  if (user && user.societyId) {
    const filtered = societies.filter((s) => s.id === user.societyId)
    return NextResponse.json({ societies: filtered })
  }

  return NextResponse.json({ societies })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !hasPermission(user.role, ['SUPER_ADMIN', 'SOCIETY_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { name, address, city, state, pincode, totalFlats, defaultMaintenance } = body

  if (!name || !address || !city || !state || !pincode) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const society = await prisma.society.create({
    data: {
      name,
      address,
      city,
      state,
      pincode,
      totalFlats: totalFlats || 0,
      defaultMaintenance: defaultMaintenance || 0,
    },
  })

  return NextResponse.json({ society }, { status: 201 })
}
