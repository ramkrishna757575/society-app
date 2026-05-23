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

  const flat = await prisma.flat.findUnique({
    where: { id },
    include: { block: true },
  })
  if (!flat || flat.block.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Flat not found' }, { status: 404 })
  }

  const updated = await prisma.flat.update({
    where: { id },
    data: {
      flatNumber: body.flatNumber ?? flat.flatNumber,
      floor: body.floor ?? flat.floor,
      maintenance: body.maintenance !== undefined ? body.maintenance : flat.maintenance,
      ownerName: body.ownerName ?? flat.ownerName,
      ownerPhone: body.ownerPhone ?? flat.ownerPhone,
      isOccupied: body.isOccupied !== undefined ? body.isOccupied : flat.isOccupied,
      blockId: body.blockId ?? flat.blockId,
    },
  })

  return NextResponse.json({ flat: updated })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params

  const flat = await prisma.flat.findUnique({
    where: { id },
    include: { block: true, _count: { select: { payments: true } } },
  })
  if (!flat || flat.block.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Flat not found' }, { status: 404 })
  }

  if (flat._count.payments > 0) {
    return NextResponse.json({ error: 'Cannot delete flat with payments' }, { status: 400 })
  }

  await prisma.flat.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
