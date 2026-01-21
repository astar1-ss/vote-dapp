import { Loader2, Plus, UserCheck } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { cn } from '../utils/cn'

interface BlockchainCandidate {
  id: number
  name: string
  voteCount: number
}

export default function CandidatesPage() {
  const { provider } = useWalletStore()
  const { contract, initializeContract, addCandidate, getCandidateCount, getCandidate, loading: contractLoading } = useContractStore()
  const [blockchainCandidates, setBlockchainCandidates] = useState<BlockchainCandidate[]>([])
  const [loadingBlockchain, setLoadingBlockchain] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  // Fetch blockchain candidates
  useEffect(() => {
    async function fetchBlockchainCandidates() {
      if (!contract) return
      
      setLoadingBlockchain(true)
      try {
        const count = await getCandidateCount()
        const fetchedCandidates: BlockchainCandidate[] = []
        
        for (let i = 1; i <= count; i++) {
          const candidate = await getCandidate(i)
          fetchedCandidates.push({
            id: Number(candidate.id),
            name: candidate.name,
            voteCount: Number(candidate.voteCount)
          })
        }
        
        setBlockchainCandidates(fetchedCandidates)
      } catch (error) {
        console.error('Failed to fetch blockchain candidates:', error)
      } finally {
        setLoadingBlockchain(false)
      }
    }

    fetchBlockchainCandidates()
  }, [contract, getCandidateCount, getCandidate])

  async function handleAddCandidate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      showToast({ variant: 'error', title: 'Error', description: 'Candidate name is required' })
      return
    }

    if (!contract) {
      showToast({ variant: 'error', title: 'Error', description: 'Please connect your wallet first' })
      return
    }

    setIsAdding(true)

    try {
      // Add to blockchain
      const candidateNumber = await addCandidate(name.trim())
      showToast({
        variant: 'success',
        title: 'Candidate Added',
        description: `${name} registered on blockchain as #${candidateNumber}`,
      })

      setName('')
      setDescription('')
      
      // Refresh blockchain candidates
      const count = await getCandidateCount()
      const fetchedCandidates: BlockchainCandidate[] = []
      for (let i = 1; i <= count; i++) {
        const candidate = await getCandidate(i)
        fetchedCandidates.push({
          id: Number(candidate.id),
          name: candidate.name,
          voteCount: Number(candidate.voteCount)
        })
      }
      setBlockchainCandidates(fetchedCandidates)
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
                placeholder="Brief description of the candidate"
                rows={3}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isAdding || contractLoading}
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

        {/* Blockchain Candidates List */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-slate-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Blockchain Candidates ({blockchainCandidates.length})
          </h2>

          {loadingBlockchain ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
            </div>
          ) : blockchainCandidates.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400">No candidates added yet</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {blockchainCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  className="rounded-lg border border-slate-700 bg-slate-800/40 p-6 transition hover:border-purple-500/50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="rounded-full bg-purple-500/20 px-3 py-1 text-sm font-semibold text-purple-400">
                      #{candidate.id}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    {candidate.name}
                  </h3>
                  <p className="text-sm text-emerald-400 mb-3">
                    Votes: {candidate.voteCount}
                  </p>
                  <p className="text-xs text-slate-500">
                    ✅ Stored on blockchain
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
