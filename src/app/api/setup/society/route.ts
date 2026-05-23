import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  if (user.societyId) {
    return NextResponse.json({ error: 'Already belongs to a society' }, { status: 400 })
  }

  const body = await request.json()
  const { name, address, city, state, pincode, totalFlats, defaultMaintenance } = body

  if (!name || !address || !city || !state) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const result = await prisma.$transaction(async (tx) => {
    const society = await tx.society.create({
      data: {
        name,
        address,
        city,
        state,
        pincode: pincode || '',
        totalFlats: totalFlats || 0,
        defaultMaintenance: defaultMaintenance || 0,
      },
    })

    await tx.user.update({
      where: { id: user.id },
      data: {
        societyId: society.id,
        role: 'SOCIETY_ADMIN',
      },
    })

    return society
  })

  return NextResponse.json({ society: result }, { status: 201 })
}
