import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

interface Voter {
  id: string
  wallet_address: string
  email: string | null
  face_token: string | null
  face_verified: boolean
  created_at: string
}

interface Candidate {
  id: string
  election_id: string
  name: string
  description: string | null
  candidate_number: number
  created_at: string
}

interface Election {
  id: string
  title: string
  description: string | null
  start_time: string | null
  end_time: string | null
  contract_address: string | null
  created_at: string
}

interface Vote {
  id: string
  election_id: string
  voter_id: string
  candidate_number: number
  tx_hash: string | null
  cast_at: string
}

export function useVoters() {
  const [voters, setVoters] = useState<Voter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchVoters()
  }, [])

  async function fetchVoters() {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('voters')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setVoters(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch voters')
    } finally {
      setLoading(false)
    }
  }

  async function addVoter(walletAddress: string, email?: string) {
    try {
      const { data, error } = await supabase
        .from('voters')
        .insert([{ wallet_address: walletAddress, email }])
        .select()
        .single()

      if (error) throw error
      setVoters((prev) => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add voter')
    }
  }

  async function verifyFace(voterId: string, faceToken: string) {
    try {
      const { data, error } = await supabase
        .from('voters')
        .update({ face_token: faceToken, face_verified: true })
        .eq('id', voterId)
        .select()
        .single()

      if (error) throw error
      setVoters((prev) => prev.map((v) => (v.id === voterId ? data : v)))
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to verify face')
    }
  }

  return { voters, loading, error, refetch: fetchVoters, addVoter, verifyFace }
}

export function useCandidates(electionId?: string) {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCandidates()
  }, [electionId])

  async function fetchCandidates() {
    try {
      setLoading(true)
      let query = supabase.from('candidates').select('*')

      if (electionId) {
        query = query.eq('election_id', electionId)
      }

      const { data, error } = await query.order('candidate_number', { ascending: true })

      if (error) throw error
      setCandidates(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch candidates')
    } finally {
      setLoading(false)
    }
  }

  async function addCandidate(electionId: string, name: string, candidateNumber: number, description?: string) {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .insert([{ election_id: electionId, name, candidate_number: candidateNumber, description }])
        .select()
        .single()

      if (error) throw error
      setCandidates((prev) => [...prev, data].sort((a, b) => a.candidate_number - b.candidate_number))
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add candidate')
    }
  }

  async function deleteCandidate(candidateId: string) {
    try {
      const { error } = await supabase
        .from('candidates')
        .delete()
        .eq('id', candidateId)

      if (error) throw error
      setCandidates((prev) => prev.filter((c) => c.id !== candidateId))
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete candidate')
    }
  }

  return { candidates, loading, error, refetch: fetchCandidates, addCandidate, deleteCandidate }
}

export function useElections() {
  const [elections, setElections] = useState<Election[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchElections()
  }, [])

  async function fetchElections() {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('elections')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setElections(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch elections')
    } finally {
      setLoading(false)
    }
  }

  async function addElection(title: string, description?: string, contractAddress?: string) {
    try {
      const { data, error } = await supabase
        .from('elections')
        .insert([{ title, description, contract_address: contractAddress }])
        .select()
        .single()

      if (error) throw error
      setElections((prev) => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add election')
    }
  }

  return { elections, loading, error, refetch: fetchElections, addElection }
}

export function useVotes(electionId?: string) {
  const [votes, setVotes] = useState<Vote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchVotes()
  }, [electionId])

  async function fetchVotes() {
    try {
      setLoading(true)
      let query = supabase.from('votes').select('*')

      if (electionId) {
        query = query.eq('election_id', electionId)
      }

      const { data, error } = await query.order('cast_at', { ascending: false })

      if (error) throw error
      setVotes(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch votes')
    } finally {
      setLoading(false)
    }
  }

  async function recordVote(electionId: string, walletAddress: string, candidateNumber: number, txHash: string) {
    try {
      // Step 1: Find or create voter by wallet address
      let { data: voter, error: voterError } = await supabase
        .from('voters')
        .select('id')
        .eq('wallet_address', walletAddress.toLowerCase())
        .single()

      // If voter doesn't exist, create them
      if (voterError || !voter) {
        console.log('Creating new voter for wallet:', walletAddress)
        const { data: newVoter, error: createError } = await supabase
          .from('voters')
          .insert([{ wallet_address: walletAddress.toLowerCase(), face_verified: true }])
          .select('id')
          .single()

        if (createError) {
          console.error('Failed to create voter:', createError)
          throw new Error('Failed to register voter: ' + createError.message)
        }
        voter = newVoter
      }

      console.log('Recording vote with voter_id:', voter.id)

      // Step 2: Record the vote
      const { data, error } = await supabase
        .from('votes')
        .insert([{
          election_id: electionId,
          voter_id: voter.id,
          candidate_number: candidateNumber,
          tx_hash: txHash,
        }])
        .select()
        .single()

      if (error) {
        console.error('Failed to record vote:', error)
        throw new Error('Failed to record vote: ' + error.message)
      }
      
      console.log('Vote recorded successfully:', data)
      setVotes((prev) => [data, ...prev])
      return data
    } catch (err) {
      console.error('recordVote error:', err)
      throw new Error(err instanceof Error ? err.message : 'Failed to record vote')
    }
  }

  return { votes, loading, error, refetch: fetchVotes, recordVote }
}
