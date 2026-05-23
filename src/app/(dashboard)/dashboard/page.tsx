import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import DashboardPage from '@/components/dashboard/DashboardPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  return <DashboardPage />
}
