import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const user = await getCurrentUser()
  if (!user || !user.societyId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const societyId = user.societyId

  const [
    totalCollection,
    totalExpenses,
    currentBalance,
    pendingExpenses,
    recentPayments,
    recentExpenses,
    collectionByMonth,
    expenseByCategory,
    totalFlats,
  ] = await Promise.all([
    prisma.payment.aggregate({
      where: { flat: { block: { societyId } } },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: { societyId, status: 'APPROVED' },
      _sum: { amount: true },
    }),
    prisma.ledgerEntry.findFirst({
      where: { societyId },
      orderBy: { recordedAt: 'desc' },
      select: { balance: true },
    }),
    prisma.expense.count({
      where: { societyId, status: 'PENDING' },
    }),
    prisma.payment.findMany({
      where: { flat: { block: { societyId } } },
      include: {
        flat: { include: { block: true } },
        collectedBy: { select: { name: true } },
      },
      orderBy: { paymentDate: 'desc' },
      take: 5,
    }),
    prisma.expense.findMany({
      where: { societyId },
      include: {
        createdBy: { select: { name: true } },
      },
      orderBy: { expenseDate: 'desc' },
      take: 5,
    }),
    prisma.payment.groupBy({
      by: ['paymentDate'],
      where: { flat: { block: { societyId } } },
      _sum: { amount: true },
      orderBy: { paymentDate: 'desc' },
      take: 12,
    }),
    prisma.expense.groupBy({
      by: ['category'],
      where: { societyId, status: 'APPROVED' },
      _sum: { amount: true },
    }),
    prisma.flat.count({
      where: { block: { societyId } },
    }),
  ])

  const totalFlatsWithPayments = await prisma.payment.groupBy({
    by: ['flatId'],
    where: { flat: { block: { societyId } } },
  })

  return NextResponse.json({
    dashboard: {
      totalCollection: totalCollection._sum?.amount || 0,
      totalExpenses: totalExpenses._sum?.amount || 0,
      currentBalance: currentBalance?.balance || 0,
      pendingExpenses,
      totalFlats,
      flatsWithPayments: totalFlatsWithPayments.length,
      collectionPercentage: totalFlats > 0 ? (totalFlatsWithPayments.length / totalFlats) * 100 : 0,
      recentPayments,
      recentExpenses,
      collectionByMonth,
      expenseByCategory,
    },
  })
}
