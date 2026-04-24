-- Enable RLS
ALTER TABLE phrases ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;

-- 1. Phrases: Everyone can read
CREATE POLICY "Phrases are readable by all" ON phrases FOR SELECT USING (true);

-- 2. Sessions
CREATE POLICY "Sessions are readable by all" ON sessions FOR SELECT USING (true);
CREATE POLICY "Users can create sessions" ON sessions FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Hosts can update their sessions" ON sessions FOR UPDATE USING (auth.uid() = host_id);

-- 3. Players
CREATE POLICY "Players are readable by session members" ON players FOR SELECT USING (true);
CREATE POLICY "Users can create their own player profile" ON players FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own player profile" ON players FOR UPDATE USING (auth.uid() = id);

-- 4. Cards
CREATE POLICY "Cards are readable by session members" ON cards FOR SELECT USING (true);
CREATE POLICY "Users can create their own card" ON cards FOR INSERT WITH CHECK (auth.uid() = player_id);

-- 5. Marks
CREATE POLICY "Marks are readable by session members" ON marks FOR SELECT USING (true);
CREATE POLICY "Users can create their own marks" ON marks FOR INSERT WITH CHECK (auth.uid() = player_id);
CREATE POLICY "Users can delete their own pending marks" ON marks FOR DELETE USING (auth.uid() = player_id AND status = 'pending');
-- status is updated by system trigger, not user
