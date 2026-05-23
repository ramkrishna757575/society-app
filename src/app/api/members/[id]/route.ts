import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()

  const member = await prisma.user.findUnique({
    where: { id },
  })
  if (!member || member.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 })
  }

  const updateData: Record<string, unknown> = {}
  if (body.name !== undefined) updateData.name = body.name
  if (body.email !== undefined) {
    const existing = await prisma.user.findFirst({ where: { email: body.email, id: { not: id } } })
    if (existing) return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
    updateData.email = body.email
  }
  if (body.phone !== undefined) updateData.phone = body.phone
  if (body.isActive !== undefined) updateData.isActive = body.isActive
  if (body.flatId !== undefined) updateData.flatId = body.flatId || null
  if (body.password && body.password.length >= 6) {
    updateData.passwordHash = await hashPassword(body.password)
  }

  if (body.role !== undefined) {
    if (!hasPermission(user.role, ['SOCIETY_ADMIN'])) {
      return NextResponse.json({ error: 'Only Society Admin can change roles' }, { status: 403 })
    }
    updateData.role = body.role
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      flat: {
        select: {
          id: true,
          flatNumber: true,
          block: { select: { name: true } },
        },
      },
    },
  })

  return NextResponse.json({ member: updated })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['SOCIETY_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params

  if (user.id === id) {
    return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 })
  }

  const member = await prisma.user.findUnique({
    where: { id },
    include: { _count: { select: { paymentsCollected: true, expensesCreated: true, expensesApproved: true } } },
  })
  if (!member || member.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 })
  }

  await prisma.user.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
