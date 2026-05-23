'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Upload, Eye, Check, X, FileText, Filter, Download, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { useDropzone } from 'react-dropzone'

const canEdit = (role: string) => ['SOCIETY_ADMIN', 'TREASURER'].includes(role)
const canCreateExpense = (role: string) => ['SOCIETY_ADMIN', 'TREASURER', 'COLLECTOR'].includes(role)
const canApprove = (role: string) => ['SOCIETY_ADMIN', 'TREASURER'].includes(role)

interface Expense {
  id: string
  title: string
  description: string | null
  amount: number
  category: string
  expenseDate: string
  status: string
  vendor: string | null
  billNumber: string | null
  createdBy: { name: string }
  approvedBy: { name: string } | null
  attachments: Array<{ id: string; fileName: string; fileKey: string }>
}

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

export default function ExpensesPage({ userRole }: { userRole: string }) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const [uploading, setUploading] = useState(false)
  const [newExpense, setNewExpense] = useState({
    title: '',
    description: '',
    amount: 0,
    category: 'MISC',
    expenseDate: new Date().toISOString().split('T')[0],
    vendor: '',
    billNumber: '',
  })

  const fetchExpenses = () => {
    const url = filterStatus ? `/api/expenses?status=${filterStatus}` : '/api/expenses'
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setExpenses(data.expenses || [])
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchExpenses()
  }, [filterStatus])

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExpense),
    })
    if (res.ok) {
      setShowAddExpense(false)
      setNewExpense({ title: '', description: '', amount: 0, category: 'MISC', expenseDate: new Date().toISOString().split('T')[0], vendor: '', billNumber: '' })
      fetchExpenses()
    }
  }

  const handleApprove = async (id: string, action: 'approve' | 'reject') => {
    const res = await fetch(`/api/expenses/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    if (res.ok) fetchExpenses()
  }

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!selectedExpense) return
      setUploading(true)
      const formData = new FormData()
      acceptedFiles.forEach((file) => formData.append('files', file))

      await fetch(`/api/expenses/${selectedExpense.id}/attachments`, {
        method: 'POST',
        body: formData,
      })
      setUploading(false)
      fetchExpenses()
    },
    [selectedExpense]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  const handleDeleteAttachment = async (expenseId: string, attachmentId: string) => {
    const res = await fetch(`/api/expenses/${expenseId}/attachments?attachmentId=${attachmentId}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      fetchExpenses()
      if (selectedExpense) {
        setSelectedExpense((prev) =>
          prev
            ? { ...prev, attachments: prev.attachments.filter((a) => a.id !== attachmentId) }
            : null
        )
      }
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Expenses</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track and approve society expenses</p>
        </div>
        {canCreateExpense(userRole) && (
          <button onClick={() => setShowAddExpense(true)} className="btn-primary">
            <Plus className="w-4 h-4 inline mr-1" /> Add Expense
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter:</span>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-auto">
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Expense</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Category</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Vendor</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-900 dark:text-white">{expense.title}</p>
                    {expense.attachments.length > 0 && (
                      <span className="text-xs text-blue-600 dark:text-blue-400">{expense.attachments.length} attachment(s)</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="badge badge-gray">{categoryLabels[expense.category]}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{expense.vendor || '-'}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{format(new Date(expense.expenseDate), 'dd MMM yyyy')}</td>
                  <td className="py-3 px-4">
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
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setSelectedExpense(expense)}
                        className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {expense.status === 'PENDING' && canApprove(userRole) && (
                        <>
                          <button
                            onClick={() => handleApprove(expense.id, 'approve')}
                            className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleApprove(expense.id, 'reject')}
                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No expenses recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedExpense && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedExpense.title}</h3>
              <button onClick={() => setSelectedExpense(null)} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Category</p>
                  <p className="font-medium text-gray-900 dark:text-white">{categoryLabels[selectedExpense.category]}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Amount</p>
                  <p className="font-medium text-red-600 dark:text-red-400">{formatCurrency(selectedExpense.amount)}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Vendor</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedExpense.vendor || '-'}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Bill Number</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedExpense.billNumber || '-'}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">{format(new Date(selectedExpense.expenseDate), 'dd MMM yyyy')}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Status</p>
                  <span
                    className={`badge ${
                      selectedExpense.status === 'APPROVED'
                        ? 'badge-success'
                        : selectedExpense.status === 'PENDING'
                        ? 'badge-warning'
                        : 'badge-danger'
                    }`}
                  >
                    {selectedExpense.status}
                  </span>
                </div>
              </div>

              {selectedExpense.description && (
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Description</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{selectedExpense.description}</p>
                </div>
              )}

              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">Attachments (Receipts/Invoices)</p>
                {canEdit(userRole) && (
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="w-8 h-8 mx-auto text-gray-400 dark:text-gray-500 mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {uploading ? 'Uploading...' : 'Drop files here or click to upload receipts/invoices'}
                    </p>
                  </div>
                )}

                {selectedExpense.attachments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {selectedExpense.attachments.map((att) => (
                      <div key={att.id} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <FileText className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                        <span className="text-sm flex-1 truncate text-gray-700 dark:text-gray-300">{att.fileName}</span>
                        <a
                          href={`/api/uploads?expenseId=${selectedExpense.id}&fileKey=${att.fileKey}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </a>
                        <a
                          href={`/api/uploads?expenseId=${selectedExpense.id}&fileKey=${att.fileKey}&download=1`}
                          className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleDeleteAttachment(selectedExpense.id, att.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddExpense && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Add Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  value={newExpense.title}
                  onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                  placeholder="e.g., Water tank cleaning"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <select
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  >
                    {Object.entries(categoryLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
                  <input
                    type="number"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={newExpense.expenseDate}
                    onChange={(e) => setNewExpense({ ...newExpense, expenseDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vendor</label>
                  <input
                    value={newExpense.vendor}
                    onChange={(e) => setNewExpense({ ...newExpense, vendor: e.target.value })}
                    placeholder="Vendor name"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bill Number</label>
                <input
                  value={newExpense.billNumber}
                  onChange={(e) => setNewExpense({ ...newExpense, billNumber: e.target.value })}
                  placeholder="Invoice/Bill number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <input
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder="Details about the expense"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddExpense(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
