import { CheckCircle, Loader2, Vote as VoteIcon, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { MetaMaskInstructions } from '../components/shared/MetaMaskInstructions'
import { FaceVerification } from '../components/shared/FaceVerification'
import { cn } from '../utils/cn'

interface BlockchainCandidate {
  id: number
  name: string
  voteCount: number
}

export default function VotePage() {
  const { account, provider, initialize } = useWalletStore()
  const { contract, initializeContract, vote, getCandidateCount, getCandidate, loading: contractLoading } = useContractStore()
  const [blockchainCandidates, setBlockchainCandidates] = useState<BlockchainCandidate[]>([])
  const [loadingCandidates, setLoadingCandidates] = useState(false)
  const [isVoting, setIsVoting] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [faceVerified, setFaceVerified] = useState(false)
  const [showFaceVerification, setShowFaceVerification] = useState(false)
  const [pendingVote, setPendingVote] = useState<{ id: number; name: string } | null>(null)

  // Initialize wallet on load
  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  // Fetch blockchain candidates
  useEffect(() => {
    async function fetchBlockchainCandidates() {
      if (!contract) return
      
      setLoadingCandidates(true)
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
        setLoadingCandidates(false)
      }
    }

    fetchBlockchainCandidates()
  }, [contract, getCandidateCount, getCandidate])

  async function handleVoteClick(candidateId: number, candidateName: string) {
    if (!account) {
      showToast({ variant: 'error', title: 'Wallet Required', description: 'Please connect MetaMask to vote' })
      return
    }

    if (hasVoted) {
      showToast({ variant: 'error', title: 'Already Voted', description: 'You have already cast your vote' })
      return
    }

    if (!contract) {
      showToast({ variant: 'error', title: 'Error', description: 'Contract not initialized' })
      return
    }

    // Require face verification before voting
    if (!faceVerified) {
      setPendingVote({ id: candidateId, name: candidateName })
      setShowFaceVerification(true)
      return
    }

    await castVote(candidateId, candidateName)
  }

  async function castVote(candidateId: number, candidateName: string) {
    setIsVoting(true)
    setSelectedCandidate(candidateId)

    try {
      const txHash = await vote(candidateId)
      showToast({
        variant: 'success',
        title: '✅ Vote Cast Successfully!',
        description: `You voted for ${candidateName}. TX: ${txHash.slice(0, 10)}...`,
      })

      setHasVoted(true)
      setSelectedCandidate(null)
      
      // Refresh candidates to show updated vote count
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
      console.error('Voting error:', error)
      const errorMsg = error instanceof Error ? error.message : 'Failed to cast vote'
      
      // Check for common errors
      if (errorMsg.includes('already voted')) {
        setHasVoted(true)
        showToast({
          variant: 'error',
          title: 'Already Voted',
          description: 'You have already cast your vote in this election',
        })
      } else if (errorMsg.includes('not registered')) {
        showToast({
          variant: 'error',
          title: 'Not Registered',
          description: 'You must be registered as a voter to cast a vote',
        })
      } else {
        showToast({
          variant: 'error',
          title: 'Voting Failed',
          description: errorMsg,
        })
      }
      setSelectedCandidate(null)
    } finally {
      setIsVoting(false)
    }
  }

  function handleFaceVerified(_faceToken: string) {
    setFaceVerified(true)
    setShowFaceVerification(false)
    
    // If there was a pending vote, cast it now
    if (pendingVote) {
      castVote(pendingVote.id, pendingVote.name)
      setPendingVote(null)
    }
  }

  if (typeof window !== 'undefined' && !(window as any).ethereum) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 p-4 sm:p-6 lg:p-10">
        <div className="max-w-4xl mx-auto mt-12 lg:mt-20">
          <MetaMaskInstructions />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 p-4 sm:p-6 lg:p-10">
      <div className="max-w-6xl mx-auto mt-12 lg:mt-20">
        {/* Election Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2 text-white text-sm font-semibold shadow-lg shadow-blue-500/30 mb-4">
            <VoteIcon className="h-4 w-4" />
            BLOCKCHAIN VOTING
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Cast Your Vote
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-4">
            Select a candidate to vote for
          </p>
        </div>

        {/* Wallet Connection Required */}
        {!account && typeof window !== 'undefined' && (window as any).ethereum && (
          <div className="mb-6 rounded-xl border border-amber-300 dark:border-amber-500/50 bg-amber-50 dark:bg-amber-500/10 p-6 text-center">
            <p className="text-amber-800 dark:text-amber-200 mb-4 font-semibold">
              🦊 Connect your wallet to cast your vote
            </p>
            <button
              onClick={async () => {
                try {
                  const ethereum = (window as any).ethereum
                  await ethereum.request({ method: 'eth_requestAccounts' })
                  window.location.reload()
                } catch (error) {
                  console.error('Failed to connect:', error)
                }
              }}
              className="rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-3 font-semibold text-white transition-all hover:from-amber-700 hover:to-amber-800 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:scale-105"
            >
              Connect MetaMask
            </button>
          </div>
        )}

        {/* Already Voted Notice */}
        {hasVoted && (
          <div className="mb-6 rounded-xl border border-green-300 dark:border-green-500/50 bg-green-50 dark:bg-green-500/10 p-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-3" />
            <p className="text-lg font-semibold text-green-800 dark:text-green-200">
              ✅ You have successfully cast your vote!
            </p>
            <p className="text-sm text-green-700 dark:text-green-300 mt-2">
              Thank you for participating in this election.
            </p>
          </div>
        )}

        {/* Loading State */}
        {loadingCandidates && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
          </div>
        )}

        {/* No Candidates */}
        {!loadingCandidates && blockchainCandidates.length === 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 text-center shadow-xl">
            <AlertCircle className="h-16 w-16 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">No Candidates Available</h2>
            <p className="text-slate-600 dark:text-slate-400">Please add candidates first from the admin panel.</p>
          </div>
        )}

        {/* Candidates Grid */}
        {!loadingCandidates && blockchainCandidates.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blockchainCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className={cn(
                  'rounded-xl border p-6 transition-all shadow-lg hover:shadow-xl',
                  selectedCandidate === candidate.id
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-900/40 scale-105'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 hover:scale-105'
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="rounded-full bg-gradient-to-r from-purple-500 to-purple-600 dark:from-purple-500/20 dark:to-purple-600/10 px-4 py-2 text-sm font-semibold text-white dark:text-purple-400 shadow-md shadow-purple-500/30 dark:shadow-none">
                    #{candidate.id}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">{candidate.name}</h3>
                <p className="text-sm text-emerald-400 mb-4">
                  Current Votes: {candidate.voteCount}
                </p>

                <button
                  onClick={() => handleVoteClick(candidate.id, candidate.name)}
                  disabled={!account || hasVoted || isVoting || contractLoading}
                  className={cn(
                    'w-full rounded-lg px-4 py-3 font-semibold transition-all flex items-center justify-center gap-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    hasVoted
                      ? 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:scale-105'
                  )}
                >
                  {isVoting && selectedCandidate === candidate.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Casting Vote...
                    </>
                  ) : hasVoted ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Already Voted
                    </>
                  ) : (
                    <>
                      <VoteIcon className="h-4 w-4" />
                      Vote for {candidate.name}
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Face Verification Modal */}
      {showFaceVerification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="max-w-md w-full">
            <div className="mb-4 text-center">
              <h3 className="text-xl font-bold text-white mb-2">Face Verification Required</h3>
              <p className="text-slate-400 text-sm">Verify your identity before casting your vote</p>
            </div>
            <FaceVerification
              onComplete={handleFaceVerified}
              onCancel={() => {
                setShowFaceVerification(false)
                setPendingVote(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
