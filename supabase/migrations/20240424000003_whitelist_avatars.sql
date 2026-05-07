-- Whitelist table: stores valid student numbers and their roles
CREATE TABLE whitelist (
  student_number TEXT PRIMARY KEY CHECK (student_number ~ '^22[0-9]{6}$'),
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE whitelist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "whitelist_public_select" ON whitelist FOR SELECT USING (true);

-- Avatars table: stores avatar options loaded from DB for player selection
CREATE TABLE avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT NOT NULL,
  label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE avatars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "avatars_public_select" ON avatars FOR SELECT USING (true);

-- Add student_number column to players (references whitelist)
ALTER TABLE players ADD COLUMN student_number TEXT REFERENCES whitelist(student_number);

-- Helper function to promote a whitelist user to admin:
-- Usage: SELECT promote_to_admin('22000001');
CREATE OR REPLACE FUNCTION promote_to_admin(p_student_number TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE whitelist SET role = 'admin' WHERE student_number = p_student_number;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Student number % not found in whitelist', p_student_number;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
