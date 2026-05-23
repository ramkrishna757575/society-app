'use client'

import { useState, useEffect } from 'react'
import { Plus, Filter, Download } from 'lucide-react'
import { format } from 'date-fns'

const canEdit = (role: string) => ['SOCIETY_ADMIN', 'TREASURER'].includes(role)
const canRecordPayment = (role: string) => ['SOCIETY_ADMIN', 'TREASURER', 'COLLECTOR'].includes(role)

interface Cycle {
  id: string
  name: string
  startDate: string
  endDate: string
  amount: number
}

interface Flat {
  id: string
  flatNumber: string
  block: { name: string }
  maintenance: number
}

interface Payment {
  id: string
  amount: number
  paymentMethod: string
  paymentDate: string
  referenceNumber: string | null
  remarks: string | null
  flat: { flatNumber: string; block: { name: string } }
  cycle: { name: string }
  collectedBy: { name: string }
}

export default function CollectionsPage({ userRole }: { userRole: string }) {
  const [cycles, setCycles] = useState<Cycle[]>([])
  const [flats, setFlats] = useState<Flat[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddPayment, setShowAddPayment] = useState(false)
  const [showAddCycle, setShowAddCycle] = useState(false)
  const [filterCycle, setFilterCycle] = useState('')
  const [newPayment, setNewPayment] = useState({
    flatId: '',
    cycleId: '',
    amount: 0,
    paymentMethod: 'CASH',
    paymentDate: new Date().toISOString().split('T')[0],
    referenceNumber: '',
    remarks: '',
  })
  const [newCycle, setNewCycle] = useState({
    name: '',
    startDate: '',
    endDate: '',
    amount: 0,
  })

  const fetchData = () => {
    Promise.all([
      fetch('/api/cycles').then((r) => r.json()),
      fetch('/api/flats').then((r) => r.json()),
      fetch(filterCycle ? `/api/payments?cycleId=${filterCycle}` : '/api/payments').then((r) => r.json()),
    ]).then(([cycleData, flatData, paymentData]) => {
      setCycles(cycleData.cycles || [])
      setFlats(flatData.flats || [])
      setPayments(paymentData.payments || [])
      setLoading(false)
    })
  }

  useEffect(() => {
    fetchData()
  }, [filterCycle])

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPayment),
    })
    if (res.ok) {
      setShowAddPayment(false)
      setNewPayment({ flatId: '', cycleId: '', amount: 0, paymentMethod: 'CASH', paymentDate: new Date().toISOString().split('T')[0], referenceNumber: '', remarks: '' })
      fetchData()
    }
  }

  const handleAddCycle = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/cycles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCycle),
    })
    if (res.ok) {
      setShowAddCycle(false)
      setNewCycle({ name: '', startDate: '', endDate: '', amount: 0 })
      fetchData()
    }
  }

  const handleCycleSelect = (cycleId: string) => {
    const cycle = cycles.find((c) => c.id === cycleId)
    if (cycle) {
      setNewPayment((prev) => ({ ...prev, cycleId, amount: cycle.amount }))
    }
  }

  const handleFlatSelect = (flatId: string) => {
    const flat = flats.find((f) => f.id === flatId)
    if (flat) {
      setNewPayment((prev) => ({ ...prev, flatId, amount: flat.maintenance || newPayment.amount }))
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)

  const methodLabels: Record<string, string> = {
    CASH: 'Cash',
    UPI: 'UPI',
    BANK_TRANSFER: 'Bank Transfer',
    CHEQUE: 'Cheque',
    ONLINE: 'Online',
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Collections</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track maintenance fee payments</p>
        </div>
        <div className="flex gap-2">
          {canEdit(userRole) && (
            <button onClick={() => setShowAddCycle(true)} className="btn-secondary">
              <Plus className="w-4 h-4 inline mr-1" /> New Cycle
            </button>
          )}
          {canRecordPayment(userRole) && (
            <button onClick={() => setShowAddPayment(true)} className="btn-primary">
              <Plus className="w-4 h-4 inline mr-1" /> Record Payment
            </button>
          )}
        </div>
      </div>

      {cycles.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by cycle:</span>
            <select
              value={filterCycle}
              onChange={(e) => setFilterCycle(e.target.value)}
              className="w-auto"
            >
              <option value="">All Cycles</option>
              {cycles.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>{cycle.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Flat</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Cycle</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Method</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Collected By</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                    {payment.flat.block.name}-{payment.flat.flatNumber}
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{payment.cycle.name}</td>
                  <td className="py-3 px-4">
                    <span className="badge badge-info">{methodLabels[payment.paymentMethod]}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                    {format(new Date(payment.paymentDate), 'dd MMM yyyy')}
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{payment.collectedBy.name}</td>
                  <td className="py-3 px-4 text-right font-semibold text-green-600 dark:text-green-400">
                    {formatCurrency(payment.amount)}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No payments recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Record Payment</h3>
            <form onSubmit={handleAddPayment} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cycle</label>
                  <select
                    value={newPayment.cycleId}
                    onChange={(e) => handleCycleSelect(e.target.value)}
                    required
                  >
                    <option value="">Select cycle</option>
                    {cycles.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Flat</label>
                  <select
                    value={newPayment.flatId}
                    onChange={(e) => handleFlatSelect(e.target.value)}
                    required
                  >
                    <option value="">Select flat</option>
                    {flats.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.block.name}-{f.flatNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
                  <input
                    type="number"
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment({ ...newPayment, amount: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method</label>
                  <select
                    value={newPayment.paymentMethod}
                    onChange={(e) => setNewPayment({ ...newPayment, paymentMethod: e.target.value })}
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={newPayment.paymentDate}
                    onChange={(e) => setNewPayment({ ...newPayment, paymentDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reference No.</label>
                  <input
                    value={newPayment.referenceNumber}
                    onChange={(e) => setNewPayment({ ...newPayment, referenceNumber: e.target.value })}
                    placeholder="Transaction ID"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Remarks</label>
                <input
                  value={newPayment.remarks}
                  onChange={(e) => setNewPayment({ ...newPayment, remarks: e.target.value })}
                  placeholder="Any notes"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddPayment(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddCycle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Create Maintenance Cycle</h3>
            <form onSubmit={handleAddCycle} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cycle Name</label>
                <input
                  value={newCycle.name}
                  onChange={(e) => setNewCycle({ ...newCycle, name: e.target.value })}
                  placeholder="e.g., January 2026"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={newCycle.startDate}
                    onChange={(e) => setNewCycle({ ...newCycle, startDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                  <input
                    type="date"
                    value={newCycle.endDate}
                    onChange={(e) => setNewCycle({ ...newCycle, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Monthly Amount</label>
                <input
                  type="number"
                  value={newCycle.amount}
                  onChange={(e) => setNewCycle({ ...newCycle, amount: parseFloat(e.target.value) })}
                  placeholder="3000"
                  required
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddCycle(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Cycle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
