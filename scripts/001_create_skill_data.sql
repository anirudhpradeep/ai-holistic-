-- Single table for the entire MVP
CREATE TABLE IF NOT EXISTS skill_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'demo_user',
  coding_score INTEGER NOT NULL DEFAULT 0,
  aptitude_score INTEGER NOT NULL DEFAULT 0,
  communication_score INTEGER NOT NULL DEFAULT 0,
  overall_score INTEGER NOT NULL DEFAULT 0,
  practice_content TEXT,
  practice_url TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  last_attempt_at TIMESTAMPTZ,
  score_history JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Disable RLS since no auth is used
ALTER TABLE skill_data DISABLE ROW LEVEL SECURITY;

-- Insert default demo user row
INSERT INTO skill_data (user_id, coding_score, aptitude_score, communication_score, overall_score, attempt_count, score_history)
VALUES ('demo_user', 0, 0, 0, 0, 0, '[]'::jsonb)
ON CONFLICT DO NOTHING;
