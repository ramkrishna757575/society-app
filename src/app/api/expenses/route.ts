import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createLedgerEntry } from '@/lib/ledger'
import { ExpenseCategory, ExpenseStatus } from '@prisma/client'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') as ExpenseStatus | null
  const category = searchParams.get('category') as ExpenseCategory | null
  const startDate = searchParams.get('startDate')
  const endDate = searchParams.get('endDate')

  const where: Record<string, unknown> = {
    societyId: user.societyId,
  }
  if (status) where.status = status
  if (category) where.category = category
  if (startDate) where.expenseDate = { ...((where.expenseDate as object) || {}), gte: new Date(startDate) }
  if (endDate) where.expenseDate = { ...((where.expenseDate as object) || {}), lte: new Date(endDate) }

  const expenses = await prisma.expense.findMany({
    where,
    include: {
      createdBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } },
      attachments: true,
    },
    orderBy: { expenseDate: 'desc' },
  })

  return NextResponse.json({ expenses })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['COLLECTOR', 'TREASURER', 'SOCIETY_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { title, description, amount, category, expenseDate, vendor, billNumber } = body

  if (!title || !amount || !category) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const societyId = user.societyId

  const expense = await prisma.$transaction(async (tx) => {
    const newExpense = await tx.expense.create({
      data: {
        title,
        description,
        amount: parseFloat(amount),
        category: category as ExpenseCategory,
        expenseDate: new Date(expenseDate || Date.now()),
        vendor,
        billNumber,
        societyId,
        createdById: user.id,
        status: hasPermission(user.role, ['TREASURER', 'SOCIETY_ADMIN']) ? ExpenseStatus.APPROVED : ExpenseStatus.PENDING,
      },
    })

    if (newExpense.status === ExpenseStatus.APPROVED) {
      await createLedgerEntry({
        societyId,
        type: 'DEBIT',
        amount: parseFloat(amount),
        description: `Expense: ${title}${vendor ? ` (${vendor})` : ''}`,
        referenceType: 'EXPENSE',
        referenceId: newExpense.id,
      })
    }

    return newExpense
  })

  return NextResponse.json({ expense }, { status: 201 })
}
