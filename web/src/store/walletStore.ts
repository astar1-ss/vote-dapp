import { BrowserProvider } from 'ethers'
import { create } from 'zustand'

interface WalletState {
  provider: BrowserProvider | null
  account: string | null
  chainId: number | null
  connecting: boolean
  error?: string
  initialize: () => Promise<void>
  connect: () => Promise<void>
  disconnect: () => void
}

const normalizeChainId = (value: bigint | number | string | null | undefined): number | null => {
  if (typeof value === 'bigint') return Number(value)
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (!Number.isNaN(parsed)) return parsed
    try {
      return parseInt(value, value.startsWith('0x') ? 16 : 10)
    } catch (err) {
      console.error('Failed to parse chain id', err)
      return null
    }
  }
  if (typeof value === 'number') return value
  return null
}

let listenersAttached = false

export const useWalletStore = create<WalletState>((set) => ({
  provider: null,
  account: null,
  chainId: null,
  connecting: false,
  error: undefined,
  initialize: async () => {
    try {
      const ethereum = (window as any).ethereum
      if (!ethereum) return

      const provider = new BrowserProvider(ethereum)
      set({ provider })

      // restore existing session if available
      const accounts = await provider.listAccounts()
      if (accounts.length > 0) {
        const account = accounts[0].address
        const network = await provider.getNetwork()
        set({ account, chainId: normalizeChainId(network.chainId), error: undefined })
      }

      if (!listenersAttached) {
        ethereum.on('accountsChanged', (accounts: string[]) => {
          const account = accounts.length > 0 ? accounts[0] : null
          set({ account })
        })

        ethereum.on('chainChanged', (chainId: string) => {
          set({ chainId: normalizeChainId(chainId) })
        })

        listenersAttached = true
      }
    } catch (error) {
      console.error('Wallet initialize error', error)
      set({ error: error instanceof Error ? error.message : 'Failed to initialize wallet' })
    }
  },
  connect: async () => {
    const ethereum = (window as any).ethereum
    if (!ethereum) {
      set({ error: 'MetaMask not found! Please install MetaMask browser extension first. Visit metamask.io to download.' })
      return
    }

    try {
      set({ connecting: true, error: undefined })
      const provider = new BrowserProvider(ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts returned from wallet.')
      }
      const account = accounts[0]
      const network = await provider.getNetwork()

      set({
        provider,
        account,
        chainId: normalizeChainId(network.chainId),
        connecting: false,
        error: undefined,
      })
    } catch (error) {
      console.error('Wallet connect error', error)
      set({
        connecting: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to connect wallet. Check MetaMask and try again.',
      })
    }
  },
  disconnect: () => {
    set({ account: null, chainId: null, provider: null, connecting: false, error: undefined })
  },
}))
