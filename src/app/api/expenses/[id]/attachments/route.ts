import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { writeFile, mkdir, unlink } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { id } = await params

  const expense = await prisma.expense.findUnique({ where: { id } })
  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
  }

  if (expense.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const formData = await request.formData()
  const files = formData.getAll('files') as File[]

  if (!files || files.length === 0) {
    return NextResponse.json({ error: 'No files provided' }, { status: 400 })
  }

  const uploadDir = join(process.cwd(), 'uploads', id)
  await mkdir(uploadDir, { recursive: true })

  const attachments = []

  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const fileKey = `${randomUUID()}-${file.name}`
    const filePath = join(uploadDir, fileKey)
    await writeFile(filePath, buffer)

    const attachment = await prisma.expenseAttachment.create({
      data: {
        expenseId: id,
        fileName: file.name,
        fileKey,
        fileType: file.type,
        fileSize: file.size,
      },
    })

    attachments.push(attachment)
  }

  return NextResponse.json({ attachments }, { status: 201 })
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { id } = await params

  const attachments = await prisma.expenseAttachment.findMany({
    where: { expenseId: id, expense: { societyId: user.societyId } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ attachments })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || !user.societyId || !hasPermission(user.role, ['COLLECTOR', 'TREASURER', 'SOCIETY_ADMIN'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await params
  const { searchParams } = new URL(request.url)
  const attachmentId = searchParams.get('attachmentId')

  if (!attachmentId) {
    return NextResponse.json({ error: 'Missing attachmentId' }, { status: 400 })
  }

  const attachment = await prisma.expenseAttachment.findUnique({
    where: { id: attachmentId },
    include: { expense: true },
  })

  if (!attachment || attachment.expense.societyId !== user.societyId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  try {
    await unlink(join(process.cwd(), 'uploads', id, attachment.fileKey))
  } catch {
    // File may not exist on disk, still delete the DB record
  }

  await prisma.expenseAttachment.delete({ where: { id: attachmentId } })

  return NextResponse.json({ success: true })
}
