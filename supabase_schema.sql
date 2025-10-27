-- Voting DApp Schema for Supabase
-- Run this in Supabase SQL Editor or via CLI

-- Create users table for admin/voter accounts
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'voter')),
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create elections table
CREATE TABLE IF NOT EXISTS elections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  contract_address TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create candidates table
CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID REFERENCES elections(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  contract_candidate_id INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create face_tokens table for mock face verification
CREATE TABLE IF NOT EXISTS face_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  verified_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create votes table for audit trail
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID REFERENCES elections(id) ON DELETE CASCADE,
  voter_id UUID REFERENCES users(id),
  candidate_id UUID REFERENCES candidates(id),
  transaction_hash TEXT,
  voted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE elections ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE face_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read own record" ON users FOR SELECT USING (auth.uid()::text = id::text);
CREATE POLICY "Public read elections" ON elections FOR SELECT USING (true);
CREATE POLICY "Admins manage elections" ON elections FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin'));
CREATE POLICY "Public read candidates" ON candidates FOR SELECT USING (true);
CREATE POLICY "Admins manage candidates" ON candidates FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin'));
CREATE POLICY "Users manage own face token" ON face_tokens FOR ALL USING (user_id = auth.uid()::uuid);
CREATE POLICY "Public read votes" ON votes FOR SELECT USING (true);
CREATE POLICY "Voters insert own votes" ON votes FOR INSERT WITH CHECK (voter_id = auth.uid()::uuid);
