import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createLedgerEntry } from '@/lib/ledger'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['TREASURER', 'SOCIETY_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params
  const societyId = user.societyId
  const body = await request.json()
  const { action } = body

  const expense = await prisma.expense.findUnique({
    where: { id },
  })

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
  }

  if (expense.status !== 'PENDING') {
    return NextResponse.json({ error: 'Expense already processed' }, { status: 400 })
  }

  const updatedExpense = await prisma.$transaction(async (tx) => {
    const updated = await tx.expense.update({
      where: { id },
      data: {
        status: action === 'approve' ? 'APPROVED' : 'REJECTED',
        approvedById: user.id,
        approvedAt: new Date(),
      },
    })

    if (action === 'approve') {
      await createLedgerEntry({
        societyId,
        type: 'DEBIT',
        amount: expense.amount,
        description: `Expense approved: ${expense.title}${expense.vendor ? ` (${expense.vendor})` : ''}`,
        referenceType: 'EXPENSE',
        referenceId: expense.id,
      })
    }

    return updated
  })

  return NextResponse.json({ expense: updatedExpense })
}
