import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import CollectionsPage from '@/components/dashboard/CollectionsPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <CollectionsPage userRole={user.role} />
}
