'use client'

import { useState, useEffect } from 'react'
import { Plus, User, Pencil, Trash2, Loader2, X } from 'lucide-react'

const canEdit = (role: string) => ['SOCIETY_ADMIN', 'TREASURER'].includes(role)
const canDelete = (role: string) => role === 'SOCIETY_ADMIN'
const canChangeRole = (role: string) => role === 'SOCIETY_ADMIN'

interface Member {
  id: string
  name: string
  email: string
  phone: string
  role: string
  isActive: boolean
  flat: { id: string; flatNumber: string; block: { name: string } } | null
}

interface Flat {
  id: string
  flatNumber: string
  block: { name: string }
}

export default function MembersPage({ userRole }: { userRole: string }) {
  const [members, setMembers] = useState<Member[]>([])
  const [flats, setFlats] = useState<Flat[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddMember, setShowAddMember] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', role: 'MEMBER', flatId: '', isActive: true, password: '' })
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'MEMBER',
    flatId: '',
  })
  const [deleting, setDeleting] = useState(false)

  const fetchData = () => {
    Promise.all([
      fetch('/api/members').then((r) => r.json()),
      fetch('/api/flats').then((r) => r.json()),
    ]).then(([memberData, flatData]) => {
      setMembers(memberData.members || [])
      setFlats(flatData.flats || [])
      setLoading(false)
    })
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMember),
    })
    if (res.ok) {
      setShowAddMember(false)
      setNewMember({ name: '', email: '', phone: '', password: '', role: 'MEMBER', flatId: '' })
      fetchData()
    }
  }

  const startEdit = (member: Member) => {
    setEditingId(member.id)
    setEditForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      role: member.role,
      flatId: member.flat?.id || '',
      isActive: member.isActive,
      password: '',
    })
  }

  const handleUpdateMember = async (id: string) => {
    const res = await fetch(`/api/members/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
    if (res.ok) {
      setEditingId(null)
      fetchData()
    }
  }

  const handleDeleteMember = async (id: string) => {
    if (!confirm('Delete this member? This cannot be undone.')) return
    setDeleting(true)
    const res = await fetch(`/api/members/${id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      fetchData()
    } else {
      const data = await res.json()
      alert(data.error || 'Failed to delete')
    }
  }

  const roleLabels: Record<string, string> = {
    SUPER_ADMIN: 'Super Admin',
    SOCIETY_ADMIN: 'Society Admin',
    TREASURER: 'Treasurer',
    COLLECTOR: 'Collector',
    MEMBER: 'Member',
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Members</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage society members and their roles</p>
        </div>
        {canEdit(userRole) && (
          <button onClick={() => setShowAddMember(true)} className="btn-primary">
            <Plus className="w-4 h-4 inline mr-1" /> Add Member
          </button>
        )}
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Member</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Email</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Phone</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Flat</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Role</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                {canEdit(userRole) && (
                  <th className="text-center py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4">
                    {editingId === member.id ? (
                      <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full text-xs" />
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{member.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingId === member.id ? (
                      <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="w-full text-xs" />
                    ) : (
                      <span className="text-gray-600 dark:text-gray-300">{member.email}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingId === member.id ? (
                      <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="w-full text-xs" />
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400">{member.phone}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingId === member.id ? (
                      <select value={editForm.flatId} onChange={(e) => setEditForm({ ...editForm, flatId: e.target.value })} className="text-xs">
                        <option value="">No flat</option>
                        {flats.map((f) => (
                          <option key={f.id} value={f.id}>{f.block.name}-{f.flatNumber}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-gray-600 dark:text-gray-300">
                        {member.flat ? `${member.flat.block.name}-${member.flat.flatNumber}` : '-'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingId === member.id ? (
                      <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })} className="text-xs" disabled={!canChangeRole(userRole)}>
                        <option value="MEMBER">Member</option>
                        <option value="COLLECTOR">Collector</option>
                        <option value="TREASURER">Treasurer</option>
                        <option value="SOCIETY_ADMIN">Society Admin</option>
                      </select>
                    ) : (
                      <span className="badge badge-info">{roleLabels[member.role]}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {editingId === member.id ? (
                      <select value={editForm.isActive ? 'true' : 'false'} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.value === 'true' })} className="text-xs">
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    ) : (
                      <span className={`badge ${member.isActive ? 'badge-success' : 'badge-gray'}`}>
                        {member.isActive ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {editingId === member.id ? (
                      <div className="flex gap-1 justify-center">
                        <button onClick={() => handleUpdateMember(member.id)} className="text-xs text-green-600 hover:underline font-medium">Save</button>
                        <button onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:underline">Cancel</button>
                      </div>
                    ) : canEdit(userRole) ? (
                      <div className="flex gap-1 justify-center">
                        <button onClick={() => startEdit(member)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                          <Pencil className="w-3.5 h-3.5 text-gray-400 hover:text-blue-500" />
                        </button>
                        {canDelete(userRole) && (
                          <button onClick={() => handleDeleteMember(member.id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" disabled={deleting}>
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

      {showAddMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Member</h3>
              <button onClick={() => setShowAddMember(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                  <input
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                  <input
                    value={newMember.phone}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                  <input
                    type="password"
                    value={newMember.password}
                    onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                  <select
                    value={newMember.role}
                    onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  >
                    <option value="MEMBER">Member</option>
                    <option value="COLLECTOR">Collector</option>
                    <option value="TREASURER">Treasurer</option>
                    <option value="SOCIETY_ADMIN">Society Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Assign Flat</label>
                  <select
                    value={newMember.flatId}
                    onChange={(e) => setNewMember({ ...newMember, flatId: e.target.value })}
                  >
                    <option value="">No flat</option>
                    {flats.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.block.name}-{f.flatNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddMember(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Member</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
