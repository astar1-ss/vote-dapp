import { ExternalLink } from 'lucide-react'

export function MetaMaskInstructions() {
  return (
    <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-white dark:from-amber-900/20 dark:to-slate-900/40 p-6 shadow-lg">
      <div className="flex items-start gap-3">
        <div className="text-3xl">🦊</div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            MetaMask Required
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
            This blockchain voting system requires MetaMask to connect your wallet and cast votes.
          </p>
          
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold">1.</span>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Install MetaMask</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Download the browser extension</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold">2.</span>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Create a Wallet</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Set up your account (takes 2 minutes)</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold">3.</span>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Come Back</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Refresh this page and click "Connect MetaMask"</p>
              </div>
            </div>
          </div>

          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:from-orange-700 hover:to-orange-800 shadow-lg shadow-orange-500/30 hover:shadow-xl hover:scale-105"
          >
            Download MetaMask
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  )
}
