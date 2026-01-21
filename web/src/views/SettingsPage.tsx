import { Calendar, Clock, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useWalletStore } from '../store/walletStore'
import { useContractStore } from '../store/contractStore'
import { showToast } from '../lib/toast'
import { cn } from '../utils/cn'

export default function SettingsPage() {
  const { account, provider } = useWalletStore()
  const { contract, initializeContract, setElectionWindow, loading: contractLoading } = useContractStore()
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')
  const [isSavingWindow, setIsSavingWindow] = useState(false)

  useEffect(() => {
    if (provider && !contract) {
      initializeContract(provider).catch(console.error)
    }
  }, [provider, contract, initializeContract])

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
            Configure blockchain election parameters
          </p>
        </div>

        {/* Election Window */}
        <div className="rounded-xl border border-blue-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 backdrop-blur-sm shadow-xl shadow-blue-200/30 dark:shadow-slate-900/50">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Set Election Window (Blockchain)
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Configure when voting is allowed. Leave empty to allow voting anytime.
          </p>

          {!account && (
            <div className="mb-4 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3">
              <p className="text-sm text-amber-700 dark:text-amber-200">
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
                  Saving to Blockchain...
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

        {/* Info Card */}
        <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">ℹ️ How it works</h3>
          <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
            <li>• The election window is stored on the blockchain smart contract</li>
            <li>• Voters can only cast votes during the active window</li>
            <li>• If no window is set, voting is allowed anytime</li>
            <li>• Only the admin wallet can change these settings</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
