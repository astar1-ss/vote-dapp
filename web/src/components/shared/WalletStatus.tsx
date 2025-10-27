import { Loader2, PlugZap } from 'lucide-react'
import { useEffect } from 'react'
import { useWalletStore } from '../../store/walletStore'
import { showToast } from '../../lib/toast'

export function WalletStatus() {
  const { account, chainId, connecting, error, connect, initialize } = useWalletStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (error) {
      showToast({ 
        variant: 'error', 
        title: '🦊 MetaMask Not Found', 
        description: error 
      })
    }
  }, [error])

  return (
    <div className="rounded-xl border border-blue-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-white dark:from-slate-900/70 dark:to-slate-900/50 p-4 shadow-lg shadow-blue-100/50 dark:shadow-slate-900/50">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-gradient-to-br from-blue-500 to-blue-600 dark:from-primary/20 dark:to-primary/10 p-2.5 text-white dark:text-primary shadow-md">
          <PlugZap className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-200">Wallet status</p>
          <p className="text-xs text-slate-700 dark:text-slate-400 font-medium">
            {chainId ? `Chain ID: ${chainId}` : 'Disconnected'}
          </p>
        </div>
      </div>

      <div className="mt-3">
        {account ? (
          <div className="rounded-lg bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800/70 dark:to-slate-800/50 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono text-slate-800 dark:text-slate-200 break-all shadow-sm">
            {account}
          </div>
        ) : (
          <button
            type="button"
            onClick={connect}
            disabled={connecting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 dark:from-primary dark:to-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition-all hover:from-blue-700 hover:to-blue-800 dark:hover:from-blue-600 dark:hover:to-blue-700 disabled:opacity-60 shadow-lg shadow-blue-500/30 dark:shadow-blue-500/20 hover:shadow-xl hover:scale-105"
          >
            {connecting && <Loader2 className="h-4 w-4 animate-spin" />} Connect MetaMask
          </button>
        )}
      </div>
    </div>
  )
}
