import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { verifyLedgerIntegrity } from '@/lib/ledger'
import { LedgerType } from '@prisma/client'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') as LedgerType | null
  const limit = parseInt(searchParams.get('limit') || '50')

  const where: Record<string, unknown> = { societyId: user.societyId }
  if (type) where.type = type

  const entries = await prisma.ledgerEntry.findMany({
    where,
    orderBy: { recordedAt: 'desc' },
    take: limit,
  })

  const integrity = await verifyLedgerIntegrity(user.societyId)

  return NextResponse.json({ entries, integrity })
}
