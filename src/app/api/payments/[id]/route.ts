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

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { flat: { include: { block: true } } },
  })
  if (!payment || payment.flat.block.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
  }

  const updated = await prisma.payment.update({
    where: { id },
    data: {
      amount: body.amount !== undefined ? parseFloat(body.amount) : payment.amount,
      paymentMethod: body.paymentMethod ?? payment.paymentMethod,
      paymentDate: body.paymentDate ? new Date(body.paymentDate) : payment.paymentDate,
      referenceNumber: body.referenceNumber !== undefined ? body.referenceNumber : payment.referenceNumber,
      remarks: body.remarks !== undefined ? body.remarks : payment.remarks,
    },
  })

  return NextResponse.json({ payment: updated })
}
