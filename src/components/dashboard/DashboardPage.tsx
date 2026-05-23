'use client'

import { useState, useEffect } from 'react'
import {
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Wallet,
  Home,
  AlertCircle,
  Clock,
  CheckCircle,
  Receipt,
} from 'lucide-react'
import { format } from 'date-fns'

interface DashboardData {
  totalCollection: number
  totalExpenses: number
  currentBalance: number
  pendingExpenses: number
  totalFlats: number
  flatsWithPayments: number
  collectionPercentage: number
  recentPayments: Array<{
    id: string
    amount: number
    paymentDate: string
    flat: { flatNumber: string; block: { name: string } }
    collectedBy: { name: string }
  }>
  recentExpenses: Array<{
    id: string
    title: string
    amount: number
    status: string
    expenseDate: string
    createdBy: { name: string }
  }>
  expenseByCategory: Array<{
    category: string
    _sum: { amount: number }
  }>
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((result) => {
        setData(result.dashboard)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!data) return null

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)

  const statCards = [
    {
      title: 'Total Collected',
      value: formatCurrency(data.totalCollection),
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(data.totalExpenses),
      icon: TrendingDown,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Current Balance',
      value: formatCurrency(data.currentBalance),
      icon: Wallet,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Collection Rate',
      value: `${data.collectionPercentage.toFixed(1)}%`,
      icon: Home,
      color: 'bg-purple-100 text-purple-600',
    },
  ]

  const categoryLabels: Record<string, string> = {
    WATER_SUPPLY: 'Water Supply',
    ELECTRICITY: 'Electricity',
    CLEANING: 'Cleaning',
    SECURITY: 'Security',
    LIFT_MAINTENANCE: 'Lift Maintenance',
    GARDENING: 'Gardening',
    REPAIRS: 'Repairs',
    SALARY: 'Salary',
    INSURANCE: 'Insurance',
    TAXES: 'Taxes',
    AMENITIES: 'Amenities',
    FESTIVAL_EVENT: 'Festival/Event',
    STATIONERY: 'Stationery',
    MISC: 'Miscellaneous',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your society finances</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.title} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color} dark:opacity-80`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Collections</h3>
            <a href="/collections" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {data.recentPayments.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">No payments recorded yet</p>
            ) : (
              data.recentPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                      <IndianRupee className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {payment.flat.block.name}-{payment.flat.flatNumber}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Collected by {payment.collectedBy.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                      +{formatCurrency(payment.amount)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {format(new Date(payment.paymentDate), 'dd MMM yyyy')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Expense Breakdown</h3>
          </div>
          <div className="space-y-3">
            {data.expenseByCategory.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">No expenses recorded yet</p>
            ) : (
              data.expenseByCategory.map((item) => (
                <div key={item.category} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {categoryLabels[item.category] || item.category}
                  </span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatCurrency(item._sum.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Expenses</h3>
            <a href="/expenses" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {data.recentExpenses.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">No expenses recorded yet</p>
            ) : (
              data.recentExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{expense.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        By {expense.createdBy.name} &middot;{' '}
                        {format(new Date(expense.expenseDate), 'dd MMM yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`badge ${
                        expense.status === 'APPROVED'
                          ? 'badge-success'
                          : expense.status === 'PENDING'
                          ? 'badge-warning'
                          : 'badge-danger'
                      }`}
                    >
                      {expense.status}
                    </span>
                    <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                      -{formatCurrency(expense.amount)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Pending Approvals</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.pendingExpenses}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Expenses awaiting approval from treasurer/admin
            </p>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                <Home className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Flats</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.flatsWithPayments}/{data.totalFlats}
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(data.collectionPercentage, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {data.collectionPercentage.toFixed(1)}% have paid maintenance
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
