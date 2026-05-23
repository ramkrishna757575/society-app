import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import SettingsPage from '@/components/dashboard/SettingsPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <SettingsPage userRole={user.role} />
}
