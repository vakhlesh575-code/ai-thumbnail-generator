-- ==============================================================================
-- Banana Pro — Supabase PostgreSQL Database Schema
-- Run this in your Supabase Project -> SQL Editor to initialize all tables
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Users Table
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY DEFAULT ('usr_' || encode(gen_random_bytes(6), 'hex')),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  credits INTEGER NOT NULL DEFAULT 50,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Thumbnails Table
CREATE TABLE IF NOT EXISTS public.thumbnails (
  id TEXT PRIMARY KEY DEFAULT ('th_' || encode(gen_random_bytes(6), 'hex')),
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  negative_prompt TEXT,
  input_image TEXT,
  output_image TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL DEFAULT '16:9',
  resolution TEXT NOT NULL DEFAULT '1280x720',
  style TEXT NOT NULL DEFAULT 'Cinematic',
  variations_count INTEGER DEFAULT 1,
  credits_used INTEGER NOT NULL DEFAULT 3,
  status TEXT NOT NULL DEFAULT 'completed',
  provider TEXT NOT NULL DEFAULT 'nano_banana',
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY DEFAULT ('proj_' || encode(gen_random_bytes(6), 'hex')),
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Project Thumbnails Junction Table
CREATE TABLE IF NOT EXISTS public.project_thumbnails (
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  thumbnail_id TEXT NOT NULL REFERENCES public.thumbnails(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (project_id, thumbnail_id)
);

-- 6. Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY DEFAULT ('txn_' || encode(gen_random_bytes(6), 'hex')),
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  credits INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  provider TEXT NOT NULL DEFAULT 'mock_checkout',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Indexes for High Performance
CREATE INDEX IF NOT EXISTS idx_supabase_thumbnails_user_id ON public.thumbnails(user_id);
CREATE INDEX IF NOT EXISTS idx_supabase_thumbnails_created_at ON public.thumbnails(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_supabase_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_supabase_transactions_user_id ON public.transactions(user_id);

-- 8. Disable RLS or Enable Open Policies for Backend Service
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thumbnails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_thumbnails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to service" ON public.users FOR ALL USING (true);
CREATE POLICY "Allow all access to service" ON public.thumbnails FOR ALL USING (true);
CREATE POLICY "Allow all access to service" ON public.projects FOR ALL USING (true);
CREATE POLICY "Allow all access to service" ON public.project_thumbnails FOR ALL USING (true);
CREATE POLICY "Allow all access to service" ON public.transactions FOR ALL USING (true);
