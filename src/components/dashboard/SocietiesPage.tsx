'use client'

import { useState, useEffect } from 'react'
import { Plus, Building2, Pencil, X } from 'lucide-react'

const canEdit = (role: string) => ['SOCIETY_ADMIN', 'SUPER_ADMIN'].includes(role)

interface Society {
  id: string
  name: string
  address: string
  city: string
  state: string
  pincode: string
  totalFlats: number
  defaultMaintenance: number
  _count: { users: number; blocks: number; cycles: number }
}

export default function SocietiesPage({ userRole }: { userRole: string }) {
  const [societies, setSocieties] = useState<Society[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    name: '', address: '', city: '', state: '', pincode: '', totalFlats: 0, defaultMaintenance: 0,
  })
  const [newSociety, setNewSociety] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    totalFlats: 0,
    defaultMaintenance: 0,
  })

  const fetchData = () => {
    fetch('/api/societies')
      .then((r) => r.json())
      .then((data) => {
        setSocieties(data.societies || [])
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/societies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSociety),
    })
    if (res.ok) {
      setShowAdd(false)
      setNewSociety({ name: '', address: '', city: '', state: '', pincode: '', totalFlats: 0, defaultMaintenance: 0 })
      fetchData()
    }
  }

  const startEdit = (society: Society) => {
    setEditingId(society.id)
    setEditForm({
      name: society.name,
      address: society.address,
      city: society.city,
      state: society.state,
      pincode: society.pincode,
      totalFlats: society.totalFlats,
      defaultMaintenance: society.defaultMaintenance,
    })
  }

  const handleUpdate = async (id: string) => {
    const res = await fetch(`/api/societies/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
    if (res.ok) {
      setEditingId(null)
      fetchData()
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Societies</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage housing societies</p>
        </div>
        {canEdit(userRole) && (
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus className="w-4 h-4 inline mr-1" /> Add Society
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {societies.map((society) => (
          <div key={society.id} className="card group relative">
            {editingId === society.id ? (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">Edit Society</h3>
                <div className="space-y-2 text-sm">
                  <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} placeholder="Name" className="w-full" />
                  <input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} placeholder="Address" className="w-full" />
                  <div className="grid grid-cols-3 gap-2">
                    <input value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} placeholder="City" />
                    <input value={editForm.state} onChange={(e) => setEditForm({ ...editForm, state: e.target.value })} placeholder="State" />
                    <input value={editForm.pincode} onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })} placeholder="Pincode" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" value={editForm.totalFlats} onChange={(e) => setEditForm({ ...editForm, totalFlats: parseInt(e.target.value) || 0 })} placeholder="Flats" />
                    <input type="number" value={editForm.defaultMaintenance} onChange={(e) => setEditForm({ ...editForm, defaultMaintenance: parseFloat(e.target.value) || 0 })} placeholder="Maintenance" />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setEditingId(null)} className="btn-secondary text-xs">Cancel</button>
                  <button onClick={() => handleUpdate(society.id)} className="btn-primary text-xs">Save</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{society.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{society.city}, {society.state}</p>
                  </div>
                  {canEdit(userRole) && (
                    <button onClick={() => startEdit(society)} className="p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                      <Pencil className="w-3.5 h-3.5 text-gray-400 hover:text-blue-500" />
                    </button>
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Total Flats</span>
                    <span className="font-medium text-gray-900 dark:text-white">{society.totalFlats}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Members</span>
                    <span className="font-medium text-gray-900 dark:text-white">{society._count.users}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Blocks</span>
                    <span className="font-medium text-gray-900 dark:text-white">{society._count.blocks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Maintenance</span>
                    <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(society.defaultMaintenance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Cycles</span>
                    <span className="font-medium text-gray-900 dark:text-white">{society._count.cycles}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 truncate">{society.address}</p>
              </>
            )}
          </div>
        ))}
        {societies.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500 dark:text-gray-400">
            <Building2 className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p>No societies added yet</p>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Society</h3>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Society Name</label>
                <input
                  value={newSociety.name}
                  onChange={(e) => setNewSociety({ ...newSociety, name: e.target.value })}
                  placeholder="e.g., Green Valley Apartments"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                <input
                  value={newSociety.address}
                  onChange={(e) => setNewSociety({ ...newSociety, address: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                  <input
                    value={newSociety.city}
                    onChange={(e) => setNewSociety({ ...newSociety, city: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                  <input
                    value={newSociety.state}
                    onChange={(e) => setNewSociety({ ...newSociety, state: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
                  <input
                    value={newSociety.pincode}
                    onChange={(e) => setNewSociety({ ...newSociety, pincode: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Flats</label>
                  <input
                    type="number"
                    value={newSociety.totalFlats}
                    onChange={(e) => setNewSociety({ ...newSociety, totalFlats: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Maintenance</label>
                  <input
                    type="number"
                    value={newSociety.defaultMaintenance}
                    onChange={(e) => setNewSociety({ ...newSociety, defaultMaintenance: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Society</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
