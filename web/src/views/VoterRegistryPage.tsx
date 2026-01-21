import { Loader2, Plus, UserPlus, Search } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { cn } from '../utils/cn'

export default function VoterRegistryPage() {
  const { provider } = useWalletStore()
  const { contract, initializeContract, registerVoter, checkVoterStatus, loading: contractLoading } = useContractStore()
  const [walletAddress, setWalletAddress] = useState('')
  const [isAddingVoter, setIsAddingVoter] = useState(false)
  const [registeredVoters, setRegisteredVoters] = useState<string[]>([])
  const [checkAddress, setCheckAddress] = useState('')
  const [checkResult, setCheckResult] = useState<{ isVoter: boolean; hasVoted: boolean } | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  async function handleCheckVoter() {
    if (!checkAddress.trim() || !contract) return
    
    setIsChecking(true)
    try {
      const status = await checkVoterStatus(checkAddress.trim())
      setCheckResult(status)
    } catch (error) {
      showToast({ variant: 'error', title: 'Error', description: 'Failed to check voter status' })
    } finally {
      setIsChecking(false)
    }
  }

  async function handleAddVoter(e: React.FormEvent) {
    e.preventDefault()
    if (!walletAddress.trim()) {
      showToast({ variant: 'error', title: 'Error', description: 'Wallet address is required' })
      return
    }

    if (!contract) {
      showToast({ variant: 'error', title: 'Error', description: 'Please connect your wallet first' })
      return
    }

    setIsAddingVoter(true)

    try {
      // Register on blockchain
      await registerVoter(walletAddress.trim())
      showToast({
        variant: 'success',
        title: 'Voter Registered',
        description: 'Voter registered on blockchain successfully',
      })

      setRegisteredVoters([...registeredVoters, walletAddress.trim()])
      setWalletAddress('')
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

        {/* Check Voter Status */}
        <div className="mb-6 sm:mb-8 rounded-xl border border-emerald-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-emerald-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Search className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            Check Voter Status (Blockchain)
          </h2>

          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={checkAddress}
                onChange={(e) => setCheckAddress(e.target.value)}
                placeholder="Enter wallet address to check..."
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 shadow-sm"
              />
              <button
                onClick={handleCheckVoter}
                disabled={!checkAddress.trim() || !contract || isChecking}
                className={cn(
                  'rounded-lg px-6 py-3 font-semibold transition-all',
                  'bg-emerald-600 text-white hover:bg-emerald-700',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  'flex items-center gap-2'
                )}
              >
                {isChecking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                Check
              </button>
            </div>

            {checkResult && (
              <div className={cn(
                'rounded-lg p-4 border',
                checkResult.isVoter 
                  ? 'border-emerald-500/50 bg-emerald-500/10' 
                  : 'border-red-500/50 bg-red-500/10'
              )}>
                <p className={cn('font-semibold', checkResult.isVoter ? 'text-emerald-400' : 'text-red-400')}>
                  {checkResult.isVoter ? '✅ Registered Voter' : '❌ Not Registered'}
                </p>
                {checkResult.isVoter && (
                  <p className={cn('text-sm mt-1', checkResult.hasVoted ? 'text-amber-400' : 'text-slate-400')}>
                    {checkResult.hasVoted ? '🗳️ Has already voted' : '🗳️ Has not voted yet'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Voters List */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-slate-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Recently Registered ({registeredVoters.length})
          </h2>
          <p className="text-sm text-slate-500 mb-4">Voters registered in this session. Use "Check Voter Status" above to verify any address on blockchain.</p>

          {registeredVoters.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400">No voters registered in this session</p>
            </div>
          ) : (
            <div className="space-y-4">
              {registeredVoters.map((voter, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-700 bg-slate-800/40 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-slate-200 truncate">
                        {voter}
                      </p>
                      <p className="text-xs text-emerald-400 mt-1">
                        ✅ Registered on blockchain
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
