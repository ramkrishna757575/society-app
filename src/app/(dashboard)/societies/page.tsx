import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import SocietiesPage from '@/components/dashboard/SocietiesPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <SocietiesPage userRole={user.role} />
}
