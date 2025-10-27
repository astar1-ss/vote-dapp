import { BarChart3, TrendingUp, Users, Vote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { showToast } from '../lib/toast'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { useCandidates, useVoters, useVotes } from '../hooks/useSupabase'
import { MetaMaskInstructions } from '../components/shared/MetaMaskInstructions'

export default function DashboardPage() {
  const { account, provider } = useWalletStore()
  const { contract, initializeContract, getCandidateCount } = useContractStore()
  const { voters } = useVoters()
  const { candidates } = useCandidates()
  const { votes } = useVotes()
  const [onChainCandidates, setOnChainCandidates] = useState(0)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch((error) => {
        showToast({
          variant: 'error',
          title: 'Contract Error',
          description: error.message,
        })
      })
    }
  }, [provider, contract, initializeContract])

  useEffect(() => {
    if (contract) {
      getCandidateCount()
        .then(setOnChainCandidates)
        .catch(console.error)
    }
  }, [contract, getCandidateCount])

  const stats = [
    {
      label: 'Total Voters',
      value: voters.length,
      icon: Users,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30',
      colorDark: 'dark:from-blue-500/20 dark:to-blue-600/10 dark:text-blue-400 dark:shadow-none',
    },
    {
      label: 'Candidates',
      value: candidates.length,
      icon: Vote,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30',
      colorDark: 'dark:from-purple-500/20 dark:to-purple-600/10 dark:text-purple-400 dark:shadow-none',
    },
    {
      label: 'Votes Cast',
      value: votes.length,
      icon: TrendingUp,
      color: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30',
      colorDark: 'dark:from-emerald-500/20 dark:to-emerald-600/10 dark:text-emerald-400 dark:shadow-none',
    },
    {
      label: 'On-Chain Candidates',
      value: onChainCandidates,
      icon: BarChart3,
      color: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30',
      colorDark: 'dark:from-orange-500/20 dark:to-orange-600/10 dark:text-orange-400 dark:shadow-none',
    },
  ]

  const verifiedVoters = voters.filter((v) => v.face_verified).length

  return (
    <div className="p-4 sm:p-6 lg:p-10 lg:ml-0">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8 mt-16 lg:mt-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Overview of your blockchain voting system
          </p>
        </div>

        {/* MetaMask Warning - Show if not installed or not connected */}
        {!account && (
          <div className="mb-6">
            {typeof window !== 'undefined' && !(window as any).ethereum ? (
              <MetaMaskInstructions />
            ) : (
              <div className="rounded-xl border border-amber-300 dark:border-amber-500/50 bg-amber-50 dark:bg-amber-500/10 p-4">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  ⚠️ Connect your wallet to interact with the smart contract
                </p>
              </div>
            )}
          </div>
        )}

        {account && !contract && (
          <div className="mb-6 rounded-xl border border-blue-300 dark:border-blue-500/50 bg-blue-50 dark:bg-blue-500/10 p-4">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              🔄 Initializing smart contract connection...
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4 mb-6 sm:mb-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900/60 dark:to-slate-900/40 p-4 sm:p-6 backdrop-blur-sm shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
                  <p className="mt-1 sm:mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">{stat.value}</p>
                </div>
                <div className={`rounded-full p-3 ${stat.color} ${stat.colorDark}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          {/* Voter Status */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-white dark:from-slate-900/60 dark:to-slate-900/40 p-6 backdrop-blur-sm shadow-lg shadow-blue-100/50 dark:shadow-slate-900/50">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">Voter Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Total Registered</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{voters.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Face Verified</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{verifiedVoters}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Pending Verification</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">{voters.length - verifiedVoters}</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-purple-50 to-white dark:from-slate-900/60 dark:to-slate-900/40 p-6 backdrop-blur-sm shadow-lg shadow-purple-100/50 dark:shadow-slate-900/50">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">Recent Activity</h2>
            {votes.length > 0 ? (
              <div className="space-y-3">
                {votes.slice(0, 5).map((vote) => (
                  <div key={vote.id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">
                      Vote cast for Candidate #{vote.candidate_number}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-500">
                      {new Date(vote.cast_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-500">No votes cast yet</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 sm:mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/60 dark:to-slate-900/40 p-6 backdrop-blur-sm shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">Quick Actions</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Link
              to="/voters"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 p-4 text-center transition-all hover:border-blue-500 dark:hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-slate-800/60 hover:shadow-lg hover:scale-105"
            >
              <Users className="h-8 w-8 mx-auto mb-2 text-blue-600 dark:text-blue-400" />
              <p className="font-medium text-slate-900 dark:text-slate-200">Register Voters</p>
            </Link>
            <Link
              to="/candidates"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 p-4 text-center transition-all hover:border-purple-500 dark:hover:border-purple-500/50 hover:bg-purple-50 dark:hover:bg-slate-800/60 hover:shadow-lg hover:scale-105"
            >
              <Vote className="h-8 w-8 mx-auto mb-2 text-purple-600 dark:text-purple-400" />
              <p className="font-medium text-slate-900 dark:text-slate-200">Add Candidates</p>
            </Link>
            <Link
              to="/settings"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 p-4 text-center transition-all hover:border-emerald-500 dark:hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-slate-800/60 hover:shadow-lg hover:scale-105"
            >
              <BarChart3 className="h-8 w-8 mx-auto mb-2 text-emerald-600 dark:text-emerald-400" />
              <p className="font-medium text-slate-900 dark:text-slate-200">Election Settings</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
