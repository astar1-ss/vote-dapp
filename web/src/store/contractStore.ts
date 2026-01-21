import { BrowserProvider, Contract } from 'ethers'
import { create } from 'zustand'
import VoteRegistryABI from '../../../contracts/artifacts/src/VoteRegistry.sol/VoteRegistry.json'

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS

interface ContractState {
  contract: Contract | null
  loading: boolean
  error: string | null
  initializeContract: (provider: BrowserProvider) => Promise<void>
  addCandidate: (name: string) => Promise<number>
  registerVoter: (voterAddress: string) => Promise<void>
  vote: (candidateId: number) => Promise<string>
  getCandidate: (candidateId: number) => Promise<{ id: bigint; name: string; voteCount: bigint }>
  getCandidateCount: () => Promise<number>
  setElectionWindow: (startTime: number, endTime: number) => Promise<void>
  checkVoterStatus: (voterAddress: string) => Promise<{ isVoter: boolean; hasVoted: boolean }>
}

export const useContractStore = create<ContractState>((set, get) => ({
  contract: null,
  loading: false,
  error: null,

  initializeContract: async (provider: BrowserProvider) => {
    try {
      if (!CONTRACT_ADDRESS) {
        throw new Error('Contract address not configured. Deploy contract first.')
      }

      set({ loading: true, error: null })
      const signer = await provider.getSigner()
      const contract = new Contract(CONTRACT_ADDRESS, VoteRegistryABI.abi, signer)
      set({ contract, loading: false })
      console.log('✅ Contract initialized:', CONTRACT_ADDRESS)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to initialize contract'
      set({ error: errorMsg, loading: false })
      console.error('Contract initialization error:', error)
      throw error
    }
  },

  addCandidate: async (name: string) => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    set({ loading: true, error: null })
    try {
      const tx = await contract.addCandidate(name)
      const receipt = await tx.wait()

      // Extract candidate ID from event
      const event = receipt.logs.find((log: { fragment?: { name: string } }) => log.fragment?.name === 'CandidateAdded')
      const candidateId = event ? Number(event.args[0]) : 0

      set({ loading: false })
      console.log('✅ Candidate added:', name, 'ID:', candidateId)
      return candidateId
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to add candidate'
      set({ error: errorMsg, loading: false })
      throw error
    }
  },

  registerVoter: async (voterAddress: string) => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    set({ loading: true, error: null })
    try {
      const tx = await contract.registerVoter(voterAddress)
      await tx.wait()
      set({ loading: false })
      console.log('✅ Voter registered:', voterAddress)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to register voter'
      set({ error: errorMsg, loading: false })
      throw error
    }
  },

  vote: async (candidateId: number) => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    set({ loading: true, error: null })
    try {
      const tx = await contract.vote(candidateId)
      const receipt = await tx.wait()
      set({ loading: false })
      console.log('✅ Vote cast for candidate:', candidateId)
      return receipt.hash
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to cast vote'
      set({ error: errorMsg, loading: false })
      throw error
    }
  },

  getCandidate: async (candidateId: number) => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    try {
      const candidate = await contract.getCandidate(candidateId)
      return {
        id: candidate[0],
        name: candidate[1],
        voteCount: candidate[2],
      }
    } catch (error) {
      console.error('Failed to get candidate:', error)
      throw error
    }
  },

  getCandidateCount: async () => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    try {
      const count = await contract.candidateCount()
      return Number(count)
    } catch (error) {
      console.error('Failed to get candidate count:', error)
      throw error
    }
  },

  setElectionWindow: async (startTime: number, endTime: number) => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    set({ loading: true, error: null })
    try {
      const tx = await contract.setElectionWindow(startTime, endTime)
      await tx.wait()
      set({ loading: false })
      console.log('✅ Election window updated')
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to set election window'
      set({ error: errorMsg, loading: false })
      throw error
    }
  },

  checkVoterStatus: async (voterAddress: string) => {
    const { contract } = get()
    if (!contract) throw new Error('Contract not initialized')

    try {
      const isVoter = await contract.isVoter(voterAddress)
      const hasVoted = await contract.hasVoted(voterAddress)
      console.log('Voter status for', voterAddress, '- isVoter:', isVoter, 'hasVoted:', hasVoted)
      return { isVoter, hasVoted }
    } catch (error) {
      console.error('Failed to check voter status:', error)
      throw error
    }
  },
}))
