import { CheckCircle2, Loader2, Plus, UserPlus, XCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useVoters } from '../hooks/useSupabase'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { FaceVerification } from '../components/shared/FaceVerification'
import { cn } from '../utils/cn'

export default function VoterRegistryPage() {
  const { provider } = useWalletStore()
  const { contract, initializeContract, registerVoter, loading: contractLoading } = useContractStore()
  const { voters, loading, addVoter, verifyFace, refetch } = useVoters()
  const [walletAddress, setWalletAddress] = useState('')
  const [email, setEmail] = useState('')
  const [isAddingVoter, setIsAddingVoter] = useState(false)
  const [verifyingVoterId, setVerifyingVoterId] = useState<string | null>(null)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  async function handleAddVoter(e: React.FormEvent) {
    e.preventDefault()
    if (!walletAddress.trim()) {
      showToast({ variant: 'error', title: 'Error', description: 'Wallet address is required' })
      return
    }

    setIsAddingVoter(true)

    try {
      // Step 1: Add to Supabase
      await addVoter(walletAddress.trim(), email.trim() || undefined)

      // Step 2: Register on blockchain (if wallet connected)
      if (contract) {
        await registerVoter(walletAddress.trim())
        showToast({
          variant: 'success',
          title: 'Voter Registered',
          description: 'Voter added to database and blockchain',
        })
      } else {
        showToast({
          variant: 'success',
          title: 'Voter Added',
          description: 'Voter added to database. Connect wallet to register on blockchain.',
        })
      }

      setWalletAddress('')
      setEmail('')
      refetch()
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Registration Failed',
        description: error instanceof Error ? error.message : 'Failed to register voter',
      })
    } finally {
      setIsAddingVoter(false)
    }
  }

  async function handleVerifyFace(voterId: string, faceToken: string) {
    try {
      await verifyFace(voterId, faceToken)
      showToast({
        variant: 'success',
        title: 'Face Verified',
        description: 'Voter identity verified successfully',
      })
      setVerifyingVoterId(null)
      refetch()
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Verification Failed',
        description: error instanceof Error ? error.message : 'Failed to verify face',
      })
    }
  }

  return (
    <div className="p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 mt-16 lg:mt-0">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Voter Registry</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Register voters and manage face verification
          </p>
        </div>

        {/* Add Voter Form */}
        <div className="mb-6 sm:mb-8 rounded-xl border border-blue-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-blue-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Register New Voter
          </h2>

          <form onSubmit={handleAddVoter} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Wallet Address *
              </label>
              <input
                type="text"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="0x..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voter@example.com"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isAddingVoter || contractLoading}
              className={cn(
                'w-full rounded-lg px-4 py-3 font-semibold transition-all',
                'bg-blue-600 text-white hover:bg-blue-700',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {isAddingVoter || contractLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Register Voter
                </>
              )}
            </button>

            {!contract && (
              <p className="text-xs text-amber-400">
                ⚠️ Connect wallet to register voters on blockchain
              </p>
            )}
          </form>
        </div>

        {/* Voters List */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-slate-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Registered Voters ({voters.length})
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
            </div>
          ) : voters.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400">No voters registered yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {voters.map((voter) => (
                <div
                  key={voter.id}
                  className="rounded-lg border border-slate-700 bg-slate-800/40 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-sm text-slate-200 truncate">
                          {voter.wallet_address}
                        </p>
                        {voter.face_verified ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-slate-500 flex-shrink-0" />
                        )}
                      </div>
                      {voter.email && (
                        <p className="text-sm text-slate-400">{voter.email}</p>
                      )}
                      <p className="text-xs text-slate-500 mt-1">
                        Registered: {new Date(voter.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    {!voter.face_verified && (
                      <button
                        onClick={() => setVerifyingVoterId(voter.id)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                      >
                        Verify Face
                      </button>
                    )}
                  </div>

                  {/* Face Verification Modal */}
                  {verifyingVoterId === voter.id && (
                    <div className="mt-4">
                      <FaceVerification
                        onVerified={(token) => handleVerifyFace(voter.id, token)}
                      />
                      <button
                        onClick={() => setVerifyingVoterId(null)}
                        className="mt-2 text-sm text-slate-400 hover:text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
