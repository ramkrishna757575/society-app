import { createHash } from 'crypto'
import { prisma } from './db'

export async function generateLedgerHash(
  societyId: string,
  type: string,
  amount: number,
  description: string,
  referenceType: string,
  referenceId: string,
  previousHash: string
): Promise<string> {
  const data = `${societyId}:${type}:${amount}:${description}:${referenceType}:${referenceId}:${previousHash}`
  return createHash('sha256').update(data).digest('hex')
}

export async function getLatestLedgerHash(societyId: string): Promise<string> {
  const latest = await prisma.ledgerEntry.findFirst({
    where: { societyId },
    orderBy: { recordedAt: 'desc' },
    select: { hash: true },
  })
  return latest?.hash || 'genesis'
}

export async function calculateCurrentBalance(societyId: string): Promise<number> {
  const latest = await prisma.ledgerEntry.findFirst({
    where: { societyId },
    orderBy: { recordedAt: 'desc' },
    select: { balance: true },
  })
  return latest?.balance || 0
}

interface CreateLedgerEntryParams {
  societyId: string
  type: 'CREDIT' | 'DEBIT'
  amount: number
  description: string
  referenceType: string
  referenceId: string
}

export async function createLedgerEntry({
  societyId,
  type,
  amount,
  description,
  referenceType,
  referenceId,
}: CreateLedgerEntryParams) {
  const previousHash = await getLatestLedgerHash(societyId)
  const currentBalance = await calculateCurrentBalance(societyId)
  const newBalance = type === 'CREDIT' ? currentBalance + amount : currentBalance - amount
  const hash = await generateLedgerHash(
    societyId,
    type,
    amount,
    description,
    referenceType,
    referenceId,
    previousHash
  )

  return prisma.ledgerEntry.create({
    data: {
      societyId,
      type,
      amount,
      balance: newBalance,
      description,
      referenceType,
      referenceId,
      hash,
      previousHash,
    },
  })
}

export async function verifyLedgerIntegrity(societyId: string): Promise<boolean> {
  const entries = await prisma.ledgerEntry.findMany({
    where: { societyId },
    orderBy: { recordedAt: 'asc' },
  })

  let previousHash = 'genesis'
  let expectedBalance = 0

  for (const entry of entries) {
    const expectedHash = await generateLedgerHash(
      societyId,
      entry.type,
      entry.amount,
      entry.description,
      entry.referenceType,
      entry.referenceId,
      previousHash
    )

    if (entry.hash !== expectedHash || entry.previousHash !== previousHash) {
      return false
    }

    expectedBalance = entry.type === 'CREDIT' ? expectedBalance + entry.amount : expectedBalance - entry.amount
    if (entry.balance !== expectedBalance) {
      return false
    }

    previousHash = entry.hash
  }

  return true
}
