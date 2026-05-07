-- Handles a player rejoining with a new anonymous auth session.
-- Deletes the old player record (cascades to cards/marks) and inserts
-- a fresh one with the new user id. Called when student_number matches
-- but auth.uid() has changed (e.g. token expired, new browser tab).
CREATE OR REPLACE FUNCTION replace_player(
  p_student_number TEXT,
  p_session_id      UUID,
  p_new_user_id     UUID,
  p_display_name    TEXT,
  p_avatar_url      TEXT
)
RETURNS VOID AS $$
BEGIN
  DELETE FROM players
  WHERE student_number = p_student_number AND session_id = p_session_id;

  INSERT INTO players (id, session_id, display_name, avatar_url, student_number, score)
  VALUES (p_new_user_id, p_session_id, p_display_name, p_avatar_url, p_student_number, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
