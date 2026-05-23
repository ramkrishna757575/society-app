import { getCurrentUser, needsSetup } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  if (await needsSetup()) {
    redirect('/setup')
  }

  if (!user.society) {
    redirect('/setup')
  }

  const userProps = {
    name: user.name,
    role: user.role,
    societyName: user.society.name,
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Sidebar user={userProps} />
      <div className="flex-1 flex flex-col min-h-screen ml-64">
        <Header user={userProps} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
