import { create } from 'zustand'

type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  title?: string
  description: string
  variant?: ToastVariant
  duration?: number
}

interface ToastStore {
  toasts: ToastItem[]
  addToast: (toast: Omit<ToastItem, 'id'>) => string
  dismissToast: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = crypto.randomUUID()
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }))

    const duration = toast.duration ?? 4000
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }))
      }, duration)
    }

    return id
  },
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

export const showToast = (toast: Omit<ToastItem, 'id'>) => useToastStore.getState().addToast(toast)
export const dismissToast = (id: string) => useToastStore.getState().dismissToast(id)
