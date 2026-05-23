import { NextResponse } from 'next/server'
import { getCurrentUser, hasPermission, hashPassword } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const members = await prisma.user.findMany({
    where: { societyId: user.societyId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      flat: {
        select: {
          id: true,
          flatNumber: true,
          block: { select: { name: true } },
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json({ members })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || !hasPermission(user.role, ['SOCIETY_ADMIN', 'TREASURER'])) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { name, email, password, phone, role, flatId } = body

  if (!name || !email || !password || !phone) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) {
    return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
  }

  const passwordHash = await hashPassword(password)

  const newMember = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      passwordHash,
      role: role || 'MEMBER',
      societyId: user.societyId,
      flatId: flatId || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
    },
  })

  return NextResponse.json({ member: newMember }, { status: 201 })
}
