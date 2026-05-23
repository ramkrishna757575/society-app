import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createLedgerEntry } from '@/lib/ledger'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const cycleId = searchParams.get('cycleId')
  const flatId = searchParams.get('flatId')
  const societyId = user.societyId

  const payments = await prisma.payment.findMany({
    where: {
      flat: { block: { societyId } },
      ...(cycleId && { cycleId }),
      ...(flatId && { flatId }),
    },
    include: {
      flat: { include: { block: true } },
      cycle: true,
      collectedBy: { select: { id: true, name: true } },
    },
    orderBy: { paymentDate: 'desc' },
  })

  return NextResponse.json({ payments })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['COLLECTOR', 'TREASURER', 'SOCIETY_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { flatId, cycleId, amount, paymentMethod, paymentDate, referenceNumber, remarks } = body

  if (!flatId || !cycleId || !amount || !paymentMethod) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const societyId = user.societyId

  const payment = await prisma.$transaction(async (tx) => {
    const newPayment = await tx.payment.create({
      data: {
        flatId,
        cycleId,
        amount: parseFloat(amount),
        paymentMethod,
        paymentDate: new Date(paymentDate || Date.now()),
        referenceNumber,
        remarks,
        collectedById: user.id,
      },
      include: {
        flat: { include: { block: true } },
        cycle: true,
      },
    })

    await createLedgerEntry({
      societyId,
      type: 'CREDIT',
      amount: parseFloat(amount),
      description: `Maintenance payment from ${newPayment.flat.block.name}-${newPayment.flat.flatNumber} (${newPayment.cycle.name})`,
      referenceType: 'PAYMENT',
      referenceId: newPayment.id,
    })

    return newPayment
  })

  return NextResponse.json({ payment }, { status: 201 })
}
