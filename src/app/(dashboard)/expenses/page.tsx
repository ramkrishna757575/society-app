import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ExpensesPage from '@/components/dashboard/ExpensesPage'

export default async function Page() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <ExpensesPage userRole={user.role} />
}
