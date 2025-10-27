import { Loader2, Plus, UserCheck, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useCandidates, useElections } from '../hooks/useSupabase'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { cn } from '../utils/cn'

export default function CandidatesPage() {
  const { provider } = useWalletStore()
  const { contract, initializeContract, addCandidate, loading: contractLoading } = useContractStore()
  const { elections } = useElections()
  const [selectedElection, setSelectedElection] = useState<string>('')
  const { candidates, loading, addCandidate: addCandidateToDb, deleteCandidate, refetch } = useCandidates(selectedElection)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  useEffect(() => {
    if (elections.length > 0 && !selectedElection) {
      setSelectedElection(elections[0].id)
    }
  }, [elections, selectedElection])

  async function handleAddCandidate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      showToast({ variant: 'error', title: 'Error', description: 'Candidate name is required' })
      return
    }

    if (!selectedElection) {
      showToast({ variant: 'error', title: 'Error', description: 'Please select an election' })
      return
    }

    setIsAdding(true)

    try {
      let candidateNumber = candidates.length + 1

      // Step 1: Add to blockchain (if wallet connected)
      if (contract) {
        candidateNumber = await addCandidate(name.trim())
        showToast({
          variant: 'success',
          title: 'Candidate Added',
          description: `${name} registered on blockchain as #${candidateNumber}`,
        })
      }

      // Step 2: Add to Supabase
      await addCandidateToDb(selectedElection, name.trim(), candidateNumber, description.trim() || undefined)

      if (!contract) {
        showToast({
          variant: 'success',
          title: 'Candidate Added',
          description: `${name} added to database. Connect wallet to add on blockchain.`,
        })
      }

      setName('')
      setDescription('')
      refetch()
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Failed to Add Candidate',
        description: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setIsAdding(false)
    }
  }

  async function handleDeleteCandidate(candidateId: string, candidateName: string) {
    if (!confirm(`Are you sure you want to delete "${candidateName}"? This cannot be undone.`)) {
      return
    }

    setDeletingId(candidateId)

    try {
      await deleteCandidate(candidateId)
      showToast({
        variant: 'success',
        title: 'Candidate Deleted',
        description: `${candidateName} has been removed`,
      })
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Failed to Delete',
        description: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 mt-16 lg:mt-0">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Candidates</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Add and manage election candidates
          </p>
        </div>

        {/* Add Candidate Form */}
        <div className="mb-6 sm:mb-8 rounded-xl border border-purple-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-purple-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            Add New Candidate
          </h2>

          <form onSubmit={handleAddCandidate} className="space-y-4">
            {elections.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Election
                </label>
                <select
                  value={selectedElection}
                  onChange={(e) => setSelectedElection(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-4 py-3 text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {elections.map((election) => (
                    <option key={election.id} value={election.id}>
                      {election.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Candidate Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter candidate name"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description or party affiliation"
                rows={3}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isAdding || contractLoading || !selectedElection}
              className={cn(
                'w-full rounded-lg px-4 py-3 font-semibold transition-all',
                'bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800',
                'shadow-lg shadow-purple-500/30 hover:shadow-xl hover:scale-[1.02]',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {isAdding || contractLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding Candidate...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add Candidate
                </>
              )}
            </button>

            {!contract && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                ⚠️ Connect wallet to add candidates on blockchain
              </p>
            )}
          </form>
        </div>

        {/* Candidates List */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-slate-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Registered Candidates ({candidates.length})
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
            </div>
          ) : candidates.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400">No candidates added yet</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {candidates.map((candidate) => (
                <div
                  key={candidate.id}
                  className="rounded-lg border border-slate-700 bg-slate-800/40 p-6 transition hover:border-purple-500/50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="rounded-full bg-purple-500/20 px-3 py-1 text-sm font-semibold text-purple-400">
                      #{candidate.candidate_number}
                    </div>
                    <button
                      onClick={() => handleDeleteCandidate(candidate.id, candidate.name)}
                      disabled={deletingId === candidate.id}
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-all disabled:opacity-50"
                      title="Delete candidate"
                    >
                      {deletingId === candidate.id ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Trash2 className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    {candidate.name}
                  </h3>
                  {candidate.description && (
                    <p className="text-sm text-slate-400 mb-3">
                      {candidate.description}
                    </p>
                  )}
                  <p className="text-xs text-slate-500">
                    Added: {new Date(candidate.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
