'use client'

import { useState, useEffect } from 'react'
import { Plus, Home, Search, Pencil, Trash2, X, Loader2 } from 'lucide-react'

const canEdit = (role: string) => ['SOCIETY_ADMIN', 'TREASURER'].includes(role)
const canDelete = (role: string) => ['SOCIETY_ADMIN', 'TREASURER'].includes(role)

interface Block {
  id: string
  name: string
  _count: { flats: number }
}

interface Flat {
  id: string
  flatNumber: string
  floor: number
  maintenance: number
  ownerName: string
  ownerPhone: string
  isOccupied: boolean
  block: { id: string; name: string }
  _count: { payments: number }
}

export default function FlatsPage({ userRole }: { userRole: string }) {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [flats, setFlats] = useState<Flat[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddBlock, setShowAddBlock] = useState(false)
  const [showAddFlat, setShowAddFlat] = useState(false)
  const [editingBlock, setEditingBlock] = useState<string | null>(null)
  const [editingFlat, setEditingFlat] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [newBlock, setNewBlock] = useState({ name: '' })
  const [newFlat, setNewFlat] = useState({
    flatNumber: '',
    floor: 1,
    blockId: '',
    maintenance: 0,
    ownerName: '',
    ownerPhone: '',
  })
  const [editBlockName, setEditBlockName] = useState('')
  const [editFlat, setEditFlat] = useState<{
    flatNumber: string
    floor: number
    blockId: string
    maintenance: number
    ownerName: string
    ownerPhone: string
    isOccupied: boolean
  }>({ flatNumber: '', floor: 1, blockId: '', maintenance: 0, ownerName: '', ownerPhone: '', isOccupied: true })
  const [deleting, setDeleting] = useState(false)

  const fetchData = () => {
    Promise.all([
      fetch('/api/blocks').then((r) => r.json()),
      fetch('/api/flats').then((r) => r.json()),
    ]).then(([blockData, flatData]) => {
      setBlocks(blockData.blocks || [])
      setFlats(flatData.flats || [])
      setLoading(false)
    })
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBlock),
    })
    if (res.ok) {
      setShowAddBlock(false)
      setNewBlock({ name: '' })
      fetchData()
    }
  }

  const handleAddFlat = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/flats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newFlat),
    })
    if (res.ok) {
      setShowAddFlat(false)
      setNewFlat({ flatNumber: '', floor: 1, blockId: '', maintenance: 0, ownerName: '', ownerPhone: '' })
      fetchData()
    }
  }

  const startEditBlock = (block: Block) => {
    setEditingBlock(block.id)
    setEditBlockName(block.name)
  }

  const handleUpdateBlock = async (id: string) => {
    if (!editBlockName.trim()) return
    const res = await fetch(`/api/blocks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editBlockName.trim() }),
    })
    if (res.ok) {
      setEditingBlock(null)
      fetchData()
    }
  }

  const handleDeleteBlock = async (id: string) => {
    if (!confirm('Delete this block? It must have no flats.')) return
    setDeleting(true)
    const res = await fetch(`/api/blocks/${id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      fetchData()
    } else {
      const data = await res.json()
      alert(data.error || 'Failed to delete')
    }
  }

  const startEditFlat = (flat: Flat) => {
    setEditingFlat(flat.id)
    setEditFlat({
      flatNumber: flat.flatNumber,
      floor: flat.floor,
      blockId: flat.block.id,
      maintenance: flat.maintenance,
      ownerName: flat.ownerName,
      ownerPhone: flat.ownerPhone,
      isOccupied: flat.isOccupied,
    })
  }

  const handleUpdateFlat = async (id: string) => {
    const res = await fetch(`/api/flats/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editFlat),
    })
    if (res.ok) {
      setEditingFlat(null)
      fetchData()
    }
  }

  const handleDeleteFlat = async (id: string) => {
    if (!confirm('Delete this flat? It must have no payments.')) return
    setDeleting(true)
    const res = await fetch(`/api/flats/${id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      fetchData()
    } else {
      const data = await res.json()
      alert(data.error || 'Failed to delete')
    }
  }

  const filteredFlats = flats.filter(
    (f) =>
      f.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
      f.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      f.block.name.toLowerCase().includes(search.toLowerCase())
  )

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Flats & Blocks</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your society structure</p>
        </div>
        {canEdit(userRole) && (
          <div className="flex gap-2">
            <button onClick={() => setShowAddBlock(true)} className="btn-secondary">
              <Plus className="w-4 h-4 inline mr-1" /> Add Block
            </button>
            <button onClick={() => setShowAddFlat(true)} className="btn-primary">
              <Plus className="w-4 h-4 inline mr-1" /> Add Flat
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {blocks.map((block) => (
          <div key={block.id} className="card text-center py-4 group relative">
            <Home className="w-6 h-6 mx-auto text-blue-600 dark:text-blue-400 mb-2" />
            {editingBlock === block.id ? (
              <div className="flex flex-col gap-1 px-2">
                <input
                  value={editBlockName}
                  onChange={(e) => setEditBlockName(e.target.value)}
                  className="text-sm text-center"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdateBlock(block.id)}
                />
                <div className="flex gap-1 justify-center">
                  <button onClick={() => handleUpdateBlock(block.id)} className="text-xs text-green-600 hover:underline">Save</button>
                  <button onClick={() => setEditingBlock(null)} className="text-xs text-gray-500 hover:underline">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <p className="font-medium text-gray-900 dark:text-white">{block.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{block._count.flats} flats</p>
                {canEdit(userRole) && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button onClick={() => startEditBlock(block)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                      <Pencil className="w-3.5 h-3.5 text-gray-400 hover:text-blue-500" />
                    </button>
                    {canDelete(userRole) && (
                      <button onClick={() => handleDeleteBlock(block.id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" disabled={deleting}>
                        <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search flats or owners..."
              className="pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Flat</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Owner</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Phone</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Maintenance</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Payments</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFlats.map((flat) => (
                <tr key={flat.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4">
                    {editingFlat === flat.id ? (
                      <div className="flex gap-1 items-center">
                        <input value={editFlat.flatNumber} onChange={(e) => setEditFlat({ ...editFlat, flatNumber: e.target.value })} className="w-20 text-xs" />
                        <input type="number" value={editFlat.floor} onChange={(e) => setEditFlat({ ...editFlat, floor: parseInt(e.target.value) })} className="w-14 text-xs" placeholder="Floor" />
                      </div>
                    ) : (
                      <>
                        <span className="font-medium text-gray-900 dark:text-white">{flat.block.name}-{flat.flatNumber}</span>
                        <span className="text-gray-500 dark:text-gray-400 ml-2">Floor {flat.floor}</span>
                      </>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingFlat === flat.id ? (
                      <input value={editFlat.ownerName} onChange={(e) => setEditFlat({ ...editFlat, ownerName: e.target.value })} className="w-full text-xs" />
                    ) : (
                      <span className="text-gray-700 dark:text-gray-300">{flat.ownerName}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingFlat === flat.id ? (
                      <input value={editFlat.ownerPhone} onChange={(e) => setEditFlat({ ...editFlat, ownerPhone: e.target.value })} className="w-full text-xs" />
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400">{flat.ownerPhone}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {editingFlat === flat.id ? (
                      <input type="number" value={editFlat.maintenance} onChange={(e) => setEditFlat({ ...editFlat, maintenance: parseFloat(e.target.value) })} className="w-24 text-xs text-right" />
                    ) : (
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(flat.maintenance)}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {editingFlat === flat.id ? (
                      <select value={editFlat.isOccupied ? 'true' : 'false'} onChange={(e) => setEditFlat({ ...editFlat, isOccupied: e.target.value === 'true' })} className="text-xs">
                        <option value="true">Occupied</option>
                        <option value="false">Vacant</option>
                      </select>
                    ) : (
                      <span className={`badge ${flat.isOccupied ? 'badge-success' : 'badge-gray'}`}>
                        {flat.isOccupied ? 'Occupied' : 'Vacant'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center text-gray-500 dark:text-gray-400">{flat._count.payments}</td>
                  <td className="py-3 px-4 text-center">
                    {editingFlat === flat.id ? (
                      <div className="flex gap-1 justify-center">
                        <button onClick={() => handleUpdateFlat(flat.id)} className="text-xs text-green-600 hover:underline font-medium">Save</button>
                        <button onClick={() => setEditingFlat(null)} className="text-xs text-gray-500 hover:underline">Cancel</button>
                      </div>
                    ) : canEdit(userRole) ? (
                      <div className="flex gap-1 justify-center">
                        <button onClick={() => startEditFlat(flat)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                          <Pencil className="w-3.5 h-3.5 text-gray-400 hover:text-blue-500" />
                        </button>
                        {canDelete(userRole) && (
                          <button onClick={() => handleDeleteFlat(flat.id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" disabled={deleting}>
                            {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" /> : <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />}
                          </button>
                        )}
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddBlock && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Block</h3>
              <button onClick={() => setShowAddBlock(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddBlock} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Block Name</label>
                <input
                  value={newBlock.name}
                  onChange={(e) => setNewBlock({ ...newBlock, name: e.target.value })}
                  placeholder="e.g., Block A"
                  required
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddBlock(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Block</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddFlat && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Flat</h3>
              <button onClick={() => setShowAddFlat(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddFlat} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Block</label>
                  <select
                    value={newFlat.blockId}
                    onChange={(e) => setNewFlat({ ...newFlat, blockId: e.target.value })}
                    required
                  >
                    <option value="">Select block</option>
                    {blocks.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Flat Number</label>
                  <input
                    value={newFlat.flatNumber}
                    onChange={(e) => setNewFlat({ ...newFlat, flatNumber: e.target.value })}
                    placeholder="e.g., 101"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Floor</label>
                  <input
                    type="number"
                    value={newFlat.floor}
                    onChange={(e) => setNewFlat({ ...newFlat, floor: parseInt(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Maintenance</label>
                  <input
                    type="number"
                    value={newFlat.maintenance}
                    onChange={(e) => setNewFlat({ ...newFlat, maintenance: parseFloat(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Owner Name</label>
                  <input
                    value={newFlat.ownerName}
                    onChange={(e) => setNewFlat({ ...newFlat, ownerName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                  <input
                    value={newFlat.ownerPhone}
                    onChange={(e) => setNewFlat({ ...newFlat, ownerPhone: e.target.value })}
                    placeholder="+91..."
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddFlat(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Flat</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
