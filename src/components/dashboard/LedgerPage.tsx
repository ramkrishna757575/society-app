'use client'

import { useState, useEffect } from 'react'
import { Shield, ShieldCheck, ShieldAlert, ArrowUpRight, ArrowDownRight, Hash } from 'lucide-react'
import { format } from 'date-fns'

interface LedgerEntry {
  id: string
  type: 'CREDIT' | 'DEBIT'
  amount: number
  balance: number
  description: string
  referenceType: string
  referenceId: string
  recordedAt: string
  hash: string
  previousHash: string
}

export default function LedgerPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>([])
  const [integrity, setIntegrity] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('')

  useEffect(() => {
    const url = filterType ? `/api/ledger?type=${filterType}` : '/api/ledger'
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.entries || [])
        setIntegrity(data.integrity)
        setLoading(false)
      })
  }, [filterType])

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Ledger</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Immutable audit trail of all transactions</p>
      </div>

      <div className="card flex items-center justify-between">
        <div className="flex items-center gap-4">
          {integrity === true ? (
            <>
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-green-700 dark:text-green-400">Ledger Integrity Verified</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">All entries are valid and tamper-proof</p>
              </div>
            </>
          ) : integrity === false ? (
            <>
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="font-medium text-red-700 dark:text-red-400">Integrity Check Failed</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Ledger may have been tampered with</p>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-auto">
            <option value="">All Entries</option>
            <option value="CREDIT">Credits Only</option>
            <option value="DEBIT">Debits Only</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Description</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Balance</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Hash</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                    {format(new Date(entry.recordedAt), 'dd MMM yyyy HH:mm')}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge ${entry.type === 'CREDIT' ? 'badge-success' : 'badge-danger'}`}>
                      {entry.type === 'CREDIT' ? (
                        <ArrowUpRight className="w-3 h-3 inline mr-1" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 inline mr-1" />
                      )}
                      {entry.type}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-gray-900 dark:text-white">{entry.description}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Ref: {entry.referenceType} ({entry.referenceId.slice(0, 8)}...)
                    </p>
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-medium ${
                      entry.type === 'CREDIT' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {entry.type === 'CREDIT' ? '+' : '-'}{formatCurrency(entry.amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(entry.balance)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-xs font-mono text-gray-400 dark:text-gray-500 flex items-center justify-center gap-1">
                      <Hash className="w-3 h-3" />
                      {entry.hash.slice(0, 12)}...
                    </span>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No ledger entries yet. Transactions will appear here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900 dark:text-blue-300">How Ledger Integrity Works</h4>
            <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
              Each entry contains a cryptographic hash that links it to the previous entry. If any entry is modified,
              the hash chain breaks, making tampering immediately detectable. This ensures complete transparency and
              accountability for all financial transactions.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
