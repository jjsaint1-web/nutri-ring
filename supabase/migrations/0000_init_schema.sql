-- supabase/migrations/0000_init_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    email TEXT UNIQUE NOT NULL,
    metabolic_age_base NUMERIC
);

-- 2. nutrients_db table
CREATE TABLE IF NOT EXISTS nutrients_db (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    half_life_hours NUMERIC,
    kdri_recommended NUMERIC,
    kdri_max NUMERIC,
    sensor_mapping JSONB,
    s_burn_trigger JSONB,
    interaction_matrix JSONB
);

-- 3. intake_logs table
CREATE TABLE IF NOT EXISTS intake_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    nutrient_id UUID REFERENCES nutrients_db(id) ON DELETE CASCADE,
    ingested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    amount_mg NUMERIC NOT NULL,
    meal_context TEXT
);

-- 4. user_badges table
CREATE TABLE IF NOT EXISTS user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    badge_type TEXT NOT NULL,
    achieved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrients_db ENABLE ROW LEVEL SECURITY;
ALTER TABLE intake_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid()::uuid = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid()::uuid = id);

CREATE POLICY "Users can delete own data" ON users
  FOR DELETE USING (auth.uid()::uuid = id);

-- RLS Policies for nutrients_db (read-only for all authenticated users)
CREATE POLICY "Anyone can read nutrients_db" ON nutrients_db
  FOR SELECT USING (auth.role() = 'authenticated');

-- RLS Policies for intake_logs
CREATE POLICY "Users can view own intake logs" ON intake_logs
  FOR SELECT USING (auth.uid()::uuid = user_id);

CREATE POLICY "Users can insert own intake logs" ON intake_logs
  FOR INSERT WITH CHECK (auth.uid()::uuid = user_id);

CREATE POLICY "Users can update own intake logs" ON intake_logs
  FOR UPDATE USING (auth.uid()::uuid = user_id);

CREATE POLICY "Users can delete own intake logs" ON intake_logs
  FOR DELETE USING (auth.uid()::uuid = user_id);

-- RLS Policies for user_badges
CREATE POLICY "Users can view own badges" ON user_badges
  FOR SELECT USING (auth.uid()::uuid = user_id);

CREATE POLICY "Users can insert own badges" ON user_badges
  FOR INSERT WITH CHECK (auth.uid()::uuid = user_id);

CREATE POLICY "Users can update own badges" ON user_badges
  FOR UPDATE USING (auth.uid()::uuid = user_id);

CREATE POLICY "Users can delete own badges" ON user_badges
  FOR DELETE USING (auth.uid()::uuid = user_id);
