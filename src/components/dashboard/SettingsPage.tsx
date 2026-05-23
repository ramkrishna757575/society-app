'use client'

import { useState, useEffect } from 'react'
import { Building2 } from 'lucide-react'

const canEditSociety = (role: string) => ['SOCIETY_ADMIN', 'SUPER_ADMIN'].includes(role)

interface Society {
  id: string
  name: string
  address: string
  city: string
  state: string
  pincode: string
  totalFlats: number
  defaultMaintenance: number
}

export default function SettingsPage({ userRole }: { userRole: string }) {
  const [society, setSociety] = useState<Society | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    totalFlats: 0,
    defaultMaintenance: 0,
  })

  useEffect(() => {
    fetch('/api/societies')
      .then((r) => r.json())
      .then((data) => {
        if (data.societies && data.societies.length > 0) {
          const s = data.societies[0]
          setSociety(s)
          setForm({
            name: s.name,
            address: s.address,
            city: s.city,
            state: s.state,
            pincode: s.pincode,
            totalFlats: s.totalFlats,
            defaultMaintenance: s.defaultMaintenance,
          })
        }
        setLoading(false)
      })
  }, [])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!society) return

    const res = await fetch(`/api/societies/${society.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (res.ok) {
      setEditing(false)
      const updated = await res.json()
      setSociety(updated.society)
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your society settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Society Details</h3>
            </div>
            {!editing && canEditSociety(userRole) && (
              <button onClick={() => setEditing(true)} className="btn-secondary text-xs">Edit</button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Society Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                  <input
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
                  <input
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Flats</label>
                  <input
                    type="number"
                    value={form.totalFlats}
                    onChange={(e) => setForm({ ...form, totalFlats: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Maintenance</label>
                  <input
                    type="number"
                    value={form.defaultMaintenance}
                    onChange={(e) => setForm({ ...form, defaultMaintenance: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          ) : society ? (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Name</p>
                  <p className="font-medium text-gray-900 dark:text-white">{society.name}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Total Flats</p>
                  <p className="font-medium text-gray-900 dark:text-white">{society.totalFlats}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Address</p>
                  <p className="font-medium text-gray-900 dark:text-white">{society.address}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Maintenance</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatCurrency(society.defaultMaintenance)}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">City</p>
                  <p className="font-medium text-gray-900 dark:text-white">{society.city}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">State</p>
                  <p className="font-medium text-gray-900 dark:text-white">{society.state}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Pincode</p>
                  <p className="font-medium text-gray-900 dark:text-white">{society.pincode}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">No society configured</p>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a href="/flats" className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <p className="font-medium text-gray-900 dark:text-white">Manage Flats</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Add or edit flats and blocks</p>
            </a>
            <a href="/members" className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <p className="font-medium text-gray-900 dark:text-white">Manage Members</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Add users and assign roles</p>
            </a>
            <a href="/collections" className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <p className="font-medium text-gray-900 dark:text-white">Create Collection Cycle</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Set up new maintenance period</p>
            </a>
            <a href="/ledger" className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <p className="font-medium text-gray-900 dark:text-white">View Ledger</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Audit trail of all transactions</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
