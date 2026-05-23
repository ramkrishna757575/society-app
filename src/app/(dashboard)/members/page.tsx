import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import MembersPage from '@/components/dashboard/MembersPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <MembersPage userRole={user.role} />
}
