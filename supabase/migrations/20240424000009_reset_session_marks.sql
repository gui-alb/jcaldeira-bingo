-- Resets all marks and scores for all players in a session.
-- Called by admin when a new player joins and a fresh round should start.
CREATE OR REPLACE FUNCTION reset_session_marks(p_session_id UUID)
RETURNS VOID AS $$
BEGIN
  DELETE FROM marks WHERE session_id = p_session_id;
  UPDATE players SET score = 0 WHERE session_id = p_session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
