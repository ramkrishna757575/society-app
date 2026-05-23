import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { readFile } from 'fs/promises'
import { join } from 'path'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new NextResponse('Not authenticated', { status: 401 })

  const { searchParams } = new URL(request.url)
  const expenseId = searchParams.get('expenseId')
  const fileKey = searchParams.get('fileKey')
  const download = searchParams.get('download')

  if (!expenseId || !fileKey) {
    return new NextResponse('Missing parameters', { status: 400 })
  }

  const filePath = join(process.cwd(), 'uploads', expenseId, fileKey)

  try {
    const file = await readFile(filePath)
    const ext = fileKey.split('.').pop()?.toLowerCase()
    const mimeTypes: Record<string, string> = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
    }
    const contentType = mimeTypes[ext || ''] || 'application/octet-stream'

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000',
    }

    if (download) {
      headers['Content-Disposition'] = `attachment; filename="${fileKey.replace(/^[^-]+-/, '')}"`
    }

    return new NextResponse(file, { headers })
  } catch {
    return new NextResponse('File not found', { status: 404 })
  }
}
