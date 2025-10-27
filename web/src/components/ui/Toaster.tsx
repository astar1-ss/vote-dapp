import { X } from 'lucide-react'
import { dismissToast, useToastStore } from '../../lib/toast'
import { cn } from '../../utils/cn'

const variantMap = {
  success: 'bg-emerald-500/10 border-emerald-500/60 text-emerald-100',
  error: 'bg-rose-500/10 border-rose-500/60 text-rose-100',
  info: 'bg-slate-700/60 border-slate-600 text-slate-100',
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex flex-col items-end gap-3 p-4 sm:p-6">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto w-full max-w-sm rounded-xl border px-4 py-3 shadow-lg backdrop-blur-md transition-all',
            variantMap[toast.variant ?? 'info'],
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              {toast.title && <h4 className="font-semibold text-sm sm:text-base">{toast.title}</h4>}
              <p className="text-sm text-slate-200/80">{toast.description}</p>
            </div>
            <button
              type="button"
              aria-label="Dismiss toast"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-200/70 transition hover:text-slate-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
