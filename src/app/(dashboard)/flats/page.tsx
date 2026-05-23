import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import FlatsPage from '@/components/dashboard/FlatsPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <FlatsPage userRole={user.role} />
}
