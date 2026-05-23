import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()

  const cycle = await prisma.maintenanceCycle.findUnique({ where: { id } })
  if (!cycle || cycle.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Cycle not found' }, { status: 404 })
  }

  const updated = await prisma.maintenanceCycle.update({
    where: { id },
    data: {
      name: body.name ?? cycle.name,
      startDate: body.startDate ? new Date(body.startDate) : cycle.startDate,
      endDate: body.endDate ? new Date(body.endDate) : cycle.endDate,
      amount: body.amount !== undefined ? parseFloat(body.amount) : cycle.amount,
    },
  })

  return NextResponse.json({ cycle: updated })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params

  const cycle = await prisma.maintenanceCycle.findUnique({ where: { id }, include: { _count: { select: { payments: true } } } })
  if (!cycle || cycle.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Cycle not found' }, { status: 404 })
  }

  if (cycle._count.payments > 0) {
    return NextResponse.json({ error: 'Cannot delete cycle with payments' }, { status: 400 })
  }

  await prisma.maintenanceCycle.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
