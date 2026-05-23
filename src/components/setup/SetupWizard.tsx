'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2,
  Home,
  Layers,
  Check,
  ArrowLeft,
  ArrowRight,
  Plus,
  X,
  Loader2,
} from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  role: string
  societyId: string | null
}

const STEPS = [
  { label: 'Society', icon: Building2 },
  { label: 'Blocks', icon: Layers },
  { label: 'Flats', icon: Home },
  { label: 'Done', icon: Check },
]

export default function SetupWizard({ user }: { user: User }) {
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const [societyForm, setSocietyForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    totalFlats: 0,
    defaultMaintenance: 0,
  })

  const [blocks, setBlocks] = useState<string[]>([])
  const [newBlock, setNewBlock] = useState('')

  const [societyId, setSocietyId] = useState<string | null>(null)

  const [flatEntries, setFlatEntries] = useState<
    { blockName: string; flatNumber: string; floor: number; ownerName: string; maintenance: number }[]
  >([])
  const [newFlat, setNewFlat] = useState({
    blockName: '',
    flatNumber: '',
    floor: 1,
    ownerName: '',
    maintenance: 0,
  })

  const createSociety = async () => {
    if (!societyForm.name || !societyForm.address || !societyForm.city || !societyForm.state) {
      setError('Please fill in all required fields')
      return false
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/setup/society', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(societyForm),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to create society')
        return false
      }

      return data.society.id
    } catch {
      setError('Network error. Please try again.')
      return false
    } finally {
      setLoading(false)
    }
  }

  const createBlocks = async (societyId: string) => {
    for (const blockName of blocks) {
      if (!blockName.trim()) continue
      await fetch('/api/blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: blockName.trim(), societyId }),
      })
    }
  }

  const createFlats = async () => {
    const blockRes = await fetch('/api/blocks')
    const blockData = await blockRes.json()
    const blockMap: Record<string, string> = {}
    blockData.blocks?.forEach((b: { id: string; name: string }) => {
      blockMap[b.name] = b.id
    })

    for (const flat of flatEntries) {
      const blockId = blockMap[flat.blockName]
      if (!blockId) continue
      await fetch('/api/flats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flatNumber: flat.flatNumber,
          floor: flat.floor,
          blockId,
          ownerName: flat.ownerName,
          maintenance: flat.maintenance,
        }),
      })
    }
  }

  const handleNext = async () => {
    if (step === 0) {
      const id = await createSociety()
      if (id) {
        setSocietyId(id)
        setStep(1)
      }
    } else if (step === 1) {
      if (societyId) await createBlocks(societyId)
      setStep(2)
    } else if (step === 2) {
      await createFlats()
      setStep(3)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  const handleBack = () => {
    if (step > 0) setStep(step - 1)
  }

  const addBlock = () => {
    if (newBlock.trim()) {
      setBlocks([...blocks, newBlock.trim()])
      setNewBlock('')
    }
  }

  const removeBlock = (index: number) => {
    setBlocks(blocks.filter((_, i) => i !== index))
  }

  const addFlat = () => {
    if (newFlat.blockName && newFlat.flatNumber && newFlat.ownerName) {
      setFlatEntries([...flatEntries, { ...newFlat }])
      setNewFlat({ blockName: '', flatNumber: '', floor: 1, ownerName: '', maintenance: 0 })
    }
  }

  const removeFlat = (index: number) => {
    setFlatEntries(flatEntries.filter((_, i) => i !== index))
  }

  const getBlockNames = () => {
    const names = [...new Set(flatEntries.map((f) => f.blockName))]
    if (blocks.length > 0) blocks.forEach((b) => { if (!names.includes(b)) names.push(b) })
    return names.length > 0 ? names : ['Block A']
  }

  const ProgressIcon = STEPS[step].icon

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Set up your society</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Step {step + 1} of {STEPS.length}
            </p>
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-2 mb-8">
            {STEPS.map((s, i) => {
              const Icon = s.icon
              const isActive = i === step
              const isComplete = i < step
              return (
                <div key={i} className="flex items-center flex-1">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium transition-all ${
                      isComplete
                        ? 'bg-green-600 text-white'
                        : isActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {isComplete ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded-full ${
                        isComplete ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Step content */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8">
            {step === 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Society Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Society Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={societyForm.name}
                      onChange={(e) => setSocietyForm({ ...societyForm, name: e.target.value })}
                      placeholder="e.g., Shree Ganesh Cooperative Housing Society"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={societyForm.address}
                      onChange={(e) => setSocietyForm({ ...societyForm, address: e.target.value })}
                      placeholder="Street address"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={societyForm.city}
                        onChange={(e) => setSocietyForm({ ...societyForm, city: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        State <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={societyForm.state}
                        onChange={(e) => setSocietyForm({ ...societyForm, state: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
                      <input
                        value={societyForm.pincode}
                        onChange={(e) => setSocietyForm({ ...societyForm, pincode: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Flats</label>
                      <input
                        type="number"
                        value={societyForm.totalFlats}
                        onChange={(e) => setSocietyForm({ ...societyForm, totalFlats: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Default Maintenance (₹)
                      </label>
                      <input
                        type="number"
                        value={societyForm.defaultMaintenance}
                        onChange={(e) =>
                          setSocietyForm({ ...societyForm, defaultMaintenance: parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Add Blocks
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Add the blocks/wings in your society. You can skip this if your society is a single building.
                </p>

                <div className="flex gap-2 mb-4">
                  <input
                    value={newBlock}
                    onChange={(e) => setNewBlock(e.target.value)}
                    placeholder="e.g., Block A"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addBlock())}
                    className="flex-1"
                  />
                  <button type="button" onClick={addBlock} className="btn-secondary whitespace-nowrap">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {blocks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {blocks.map((block, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-lg text-sm"
                      >
                        <Layers className="w-4 h-4" />
                        {block}
                        <button onClick={() => removeBlock(i)} className="hover:text-red-500">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Home className="w-5 h-5" />
                  Add Flats
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Add flats to each block. You can skip and add them later from the dashboard.
                </p>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <select
                    value={newFlat.blockName}
                    onChange={(e) => setNewFlat({ ...newFlat, blockName: e.target.value })}
                  >
                    <option value="">Block</option>
                    {getBlockNames().map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <input
                    value={newFlat.flatNumber}
                    onChange={(e) => setNewFlat({ ...newFlat, flatNumber: e.target.value })}
                    placeholder="Flat No."
                  />
                  <input
                    type="number"
                    value={newFlat.floor}
                    onChange={(e) => setNewFlat({ ...newFlat, floor: parseInt(e.target.value) || 1 })}
                    placeholder="Floor"
                  />
                  <input
                    value={newFlat.ownerName}
                    onChange={(e) => setNewFlat({ ...newFlat, ownerName: e.target.value })}
                    placeholder="Owner name"
                  />
                  <input
                    type="number"
                    value={newFlat.maintenance}
                    onChange={(e) => setNewFlat({ ...newFlat, maintenance: parseFloat(e.target.value) || 0 })}
                    placeholder="Maintenance"
                  />
                  <button type="button" onClick={addFlat} className="btn-secondary">
                    <Plus className="w-4 h-4 inline mr-1" /> Add
                  </button>
                </div>

                {flatEntries.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {flatEntries.map((flat, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm"
                      >
                        <span className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium">{flat.blockName}</span> - {flat.flatNumber} (Floor {flat.floor})
                          {flat.ownerName && <span className="text-gray-500 dark:text-gray-400 ml-2">{flat.ownerName}</span>}
                        </span>
                        <button onClick={() => removeFlat(i)} className="text-gray-400 hover:text-red-500">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">All set!</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-2">
                  Your society is ready. You can now start tracking maintenance.
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
                  Add more members, create collection cycles, and track expenses from the dashboard.
                </p>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleBack}
                disabled={step === 0}
                className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-0 disabled:pointer-events-none transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                onClick={handleNext}
                disabled={loading}
                className="flex items-center gap-2 btn-primary"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {step === STEPS.length - 1 ? 'Go to Dashboard' : 'Continue'}
                    {step < STEPS.length - 1 && <ArrowRight className="w-4 h-4" />}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
