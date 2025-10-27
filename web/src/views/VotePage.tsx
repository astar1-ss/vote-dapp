import { CheckCircle, Loader2, Vote as VoteIcon, Users, Calendar, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useElections, useCandidates, useVotes } from '../hooks/useSupabase'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { FaceVerification } from '../components/shared/FaceVerification'
import { MetaMaskInstructions } from '../components/shared/MetaMaskInstructions'
import { cn } from '../utils/cn'
import { supabase } from '../lib/supabaseClient'

export default function VotePage() {
  const { account, provider, initialize } = useWalletStore()
  const { contract, initializeContract, vote, loading: contractLoading } = useContractStore()
  const { elections } = useElections()
  const [activeElection, setActiveElection] = useState<any>(null)
  const { candidates } = useCandidates(activeElection?.id)
  const { recordVote } = useVotes(activeElection?.id)
  const [isVoting, setIsVoting] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null)
  const [showFaceVerification, setShowFaceVerification] = useState(false)
  const [pendingVote, setPendingVote] = useState<any>(null)

  // Initialize wallet on load
  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

  useEffect(() => {
    // Find active election (current time between start and end)
    const now = new Date()
    const active = elections.find(
      (e) => e.start_time && e.end_time && new Date(e.start_time) <= now && new Date(e.end_time) >= now
    )
    setActiveElection(active || elections[0] || null)
  }, [elections])

  // Check if current user has already voted
  // Note: We'll need to fetch the voter record to check by ID, but for now we can check after each vote
  const [hasVoted, setHasVoted] = useState(false)

  useEffect(() => {
    async function checkIfVoted() {
      if (!account || !activeElection) return

      try {
        // Check if voter exists and has voted
        const { data: voter } = await supabase
          .from('voters')
          .select('id')
          .eq('wallet_address', account.toLowerCase())
          .single()

        if (voter) {
          const { data: existingVotes } = await supabase
            .from('votes')
            .select('id')
            .eq('voter_id', voter.id)
            .eq('election_id', activeElection.id)

          setHasVoted(!!(existingVotes && existingVotes.length > 0))
        }
      } catch (error) {
        console.error('Error checking vote status:', error)
      }
    }

    checkIfVoted()
  }, [account, activeElection])

  async function handleVoteClick(candidate: any) {
    if (!account) {
      showToast({ variant: 'error', title: 'Wallet Required', description: 'Please connect MetaMask to vote' })
      return
    }

    if (hasVoted) {
      showToast({ variant: 'error', title: 'Already Voted', description: 'You have already cast your vote' })
      return
    }

    // Trigger face verification
    setPendingVote(candidate)
    setShowFaceVerification(true)
  }

  async function handleFaceVerified(_faceToken: string) {
    console.log('Face verified! Starting vote recording...')
    
    if (!pendingVote || !account || !activeElection) {
      console.error('Missing data:', { pendingVote, account, activeElection })
      showToast({
        variant: 'error',
        title: 'Error',
        description: 'Missing required data. Please try again.',
      })
      return
    }

    setIsVoting(true)
    setShowFaceVerification(false)

    try {
      console.log('Recording vote for:', pendingVote.name)
      
      // Step 1: Cast vote on blockchain (skip if no contract)
      let txHash = ''
      if (contract) {
        console.log('Casting vote on blockchain...')
        txHash = await vote(pendingVote.candidate_number)
        showToast({
          variant: 'success',
          title: 'Vote Recorded on Blockchain',
          description: `Transaction: ${txHash.slice(0, 10)}...`,
        })
      }

      // Step 2: Record vote in database
      console.log('Recording vote in database...')
      await recordVote(activeElection.id, account, pendingVote.candidate_number, txHash || 'no-blockchain')

      showToast({
        variant: 'success',
        title: '✅ Vote Cast Successfully!',
        description: `You voted for ${pendingVote.name}`,
      })

      setPendingVote(null)
      setSelectedCandidate(null)
      setHasVoted(true)
      
    } catch (error) {
      console.error('Voting error:', error)
      showToast({
        variant: 'error',
        title: 'Voting Failed',
        description: error instanceof Error ? error.message : 'Failed to cast vote',
      })
      setShowFaceVerification(false)
    } finally {
      setIsVoting(false)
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

  if (!activeElection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 p-4 sm:p-6 lg:p-10">
        <div className="max-w-4xl mx-auto mt-12 lg:mt-20">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 text-center shadow-xl">
            <AlertCircle className="h-16 w-16 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">No Active Election</h2>
            <p className="text-slate-600 dark:text-slate-400">There are no elections currently open for voting.</p>
          </div>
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
            LIVE ELECTION
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            {activeElection.title}
          </h1>
          {activeElection.description && (
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-4">{activeElection.description}</p>
          )}
          <div className="flex items-center justify-center gap-4 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {activeElection.start_time && new Date(activeElection.start_time).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {candidates.length} Candidates
            </div>
          </div>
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

        {/* Candidates Grid */}
        {candidates.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 text-center shadow-xl">
            <p className="text-slate-600 dark:text-slate-400">No candidates available for this election</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {candidates.map((candidate) => (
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
                    #{candidate.candidate_number}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">{candidate.name}</h3>
                {candidate.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{candidate.description}</p>
                )}

                <button
                  onClick={() => {
                    setSelectedCandidate(candidate.id)
                    handleVoteClick(candidate)
                  }}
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
            <FaceVerification
              onComplete={handleFaceVerified}
              onCancel={() => {
                setShowFaceVerification(false)
                setPendingVote(null)
                setSelectedCandidate(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
