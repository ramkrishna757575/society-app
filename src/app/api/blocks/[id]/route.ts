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

  const block = await prisma.block.findUnique({ where: { id } })
  if (!block || block.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Block not found' }, { status: 404 })
  }

  const updated = await prisma.block.update({
    where: { id },
    data: {
      name: body.name ?? block.name,
    },
  })

  return NextResponse.json({ block: updated })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params

  const block = await prisma.block.findUnique({ where: { id }, include: { _count: { select: { flats: true } } } })
  if (!block || block.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Block not found' }, { status: 404 })
  }

  if (block._count.flats > 0) {
    return NextResponse.json({ error: 'Cannot delete block with flats' }, { status: 400 })
  }

  await prisma.block.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
