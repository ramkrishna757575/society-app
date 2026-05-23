import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import SetupWizard from '@/components/setup/SetupWizard'
import { prisma } from '@/lib/db'

export default async function SetupPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const societyCount = await prisma.society.count()
  if (societyCount > 0 && user.societyId) {
    redirect('/dashboard')
  }

  return <SetupWizard user={user} />
}
