import { Calendar, Clock, Loader2, Save, Settings2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useElections } from '../hooks/useSupabase'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { cn } from '../utils/cn'
import { FaceVerification } from '../components/shared/FaceVerification'

export default function SettingsPage() {
  const { account, provider } = useWalletStore()
  const { contract, initializeContract, setElectionWindow, loading: contractLoading } = useContractStore()
  const { elections, addElection, refetch } = useElections()
  const [electionTitle, setElectionTitle] = useState('')
  const [electionDescription, setElectionDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isSavingWindow, setIsSavingWindow] = useState(false)
  const [showFaceVerification, setShowFaceVerification] = useState(false)
  const [pendingElectionData, setPendingElectionData] = useState<{ title: string; description: string } | null>(null)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  async function handleCreateElection(e: React.FormEvent) {
    e.preventDefault()
    if (!electionTitle.trim()) {
      showToast({ variant: 'error', title: 'Error', description: 'Election title is required' })
      return
    }

    // Store election data and trigger face verification
    setPendingElectionData({
      title: electionTitle.trim(),
      description: electionDescription.trim()
    })
    setShowFaceVerification(true)
  }

  async function handleAdminVerified(_faceToken: string) {
    if (!pendingElectionData) return

    setShowFaceVerification(false)
    setIsCreating(true)

    try {
      const contractAddress = contract ? import.meta.env.VITE_CONTRACT_ADDRESS : null
      await addElection(pendingElectionData.title, pendingElectionData.description || undefined, contractAddress || undefined)

      showToast({
        variant: 'success',
        title: 'Election Created',
        description: `${pendingElectionData.title} has been created`,
      })

      setElectionTitle('')
      setElectionDescription('')
      setPendingElectionData(null)
      refetch()
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Failed to Create Election',
        description: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setIsCreating(false)
    }
  }

  async function handleSetElectionWindow(e: React.FormEvent) {
    e.preventDefault()
    if (!contract) {
      showToast({ variant: 'error', title: 'Error', description: 'Connect wallet first' })
      return
    }

    if (!startDate || !startTime || !endDate || !endTime) {
      showToast({ variant: 'error', title: 'Error', description: 'All date/time fields are required' })
      return
    }

    setIsSavingWindow(true)

    try {
      const startTimestamp = Math.floor(new Date(`${startDate}T${startTime}`).getTime() / 1000)
      const endTimestamp = Math.floor(new Date(`${endDate}T${endTime}`).getTime() / 1000)

      if (endTimestamp <= startTimestamp) {
        throw new Error('End time must be after start time')
      }

      await setElectionWindow(startTimestamp, endTimestamp)

      showToast({
        variant: 'success',
        title: 'Election Window Updated',
        description: 'On-chain election timing has been configured',
      })
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Failed to Update Window',
        description: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setIsSavingWindow(false)
    }
  }

  return (
    <div className="p-6 lg:p-10">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 mt-16 lg:mt-0">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Configure elections and blockchain parameters
          </p>
        </div>

        {/* Create Election */}
        <div className="mb-6 sm:mb-8 rounded-xl border border-emerald-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-emerald-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            Create New Election
          </h2>

          <form onSubmit={handleCreateElection} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Election Title *
              </label>
              <input
                type="text"
                value={electionTitle}
                onChange={(e) => setElectionTitle(e.target.value)}
                placeholder="e.g., 2025 General Election"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Description (Optional)
              </label>
              <textarea
                value={electionDescription}
                onChange={(e) => setElectionDescription(e.target.value)}
                placeholder="Brief description of this election"
                rows={3}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isCreating}
              className={cn(
                'w-full rounded-lg px-4 py-3 font-semibold transition-all',
                'bg-emerald-600 text-white hover:bg-emerald-700',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Create Election
                </>
              )}
            </button>
          </form>
        </div>

        {/* Election Window */}
        <div className="mb-6 sm:mb-8 rounded-xl border border-blue-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-blue-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Set Election Window (Blockchain)
          </h2>

          {!account && (
            <div className="mb-4 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3">
              <p className="text-sm text-amber-200">
                ⚠️ Connect your wallet to configure on-chain election timing
              </p>
            </div>
          )}

          <form onSubmit={handleSetElectionWindow} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Start Time *
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-sm"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  End Time *
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!contract || isSavingWindow || contractLoading}
              className={cn(
                'w-full rounded-lg px-4 py-3 font-semibold transition-all',
                'bg-blue-600 text-white hover:bg-blue-700',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {isSavingWindow || contractLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4" />
                  Set Election Window
                </>
              )}
            </button>
          </form>
        </div>

        {/* Existing Elections */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-slate-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Existing Elections ({elections.length})
          </h2>

          {elections.length === 0 ? (
            <p className="text-slate-400">No elections created yet</p>
          ) : (
            <div className="space-y-4">
              {elections.map((election) => (
                <div
                  key={election.id}
                  className="rounded-lg border border-slate-700 bg-slate-800/40 p-4"
                >
                  <h3 className="font-semibold text-slate-100 mb-1">{election.title}</h3>
                  {election.description && (
                    <p className="text-sm text-slate-400 mb-2">{election.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>Created: {new Date(election.created_at).toLocaleDateString()}</span>
                    {election.contract_address && (
                      <span className="text-emerald-400">✓ Blockchain Linked</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admin Face Verification Modal */}
      {showFaceVerification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="max-w-md w-full">
            <div className="mb-4 text-center">
              <h3 className="text-xl font-bold text-white mb-2">Admin Authentication Required</h3>
              <p className="text-slate-400 text-sm">Verify your identity to create a new election</p>
            </div>
            <FaceVerification
              onComplete={handleAdminVerified}
              onCancel={() => {
                setShowFaceVerification(false)
                setPendingElectionData(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
