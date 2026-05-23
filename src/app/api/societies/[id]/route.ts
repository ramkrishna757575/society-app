import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'SUPER_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params

  const society = await prisma.society.findUnique({ where: { id } })
  if (!society) {
    return NextResponse.json({ error: 'Society not found' }, { status: 404 })
  }

  if (society.id !== user.societyId && user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Not your society' }, { status: 403 })
  }

  const body = await request.json()

  const updated = await prisma.society.update({
    where: { id },
    data: {
      name: body.name,
      address: body.address,
      city: body.city,
      state: body.state,
      pincode: body.pincode,
      totalFlats: body.totalFlats,
      defaultMaintenance: body.defaultMaintenance,
    },
  })

  return NextResponse.json({ society: updated })
}
