import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import LedgerPage from '@/components/dashboard/LedgerPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <LedgerPage />
}
