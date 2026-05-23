import { NextResponse } from 'next/server'
import { hashPassword, createToken, setAuthCookie } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password, phone, role, societyId } = body

    if (!name || !email || !password || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    const creatingNewSociety = !societyId

    const userRole = role || (creatingNewSociety ? 'SOCIETY_ADMIN' : 'MEMBER')

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash: await hashPassword(password),
        role: userRole,
        societyId: societyId || null,
      },
    })

    const token = await createToken({
      userId: user.id,
      role: user.role,
      societyId: user.societyId || '',
    })

    await setAuthCookie(token)

    return NextResponse.json(
      {
        message: 'Registration successful',
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        needsSetup: creatingNewSociety,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
