-- When a session is closed, delete all player records for that session.
-- cards and marks cascade automatically via FK ON DELETE CASCADE.
CREATE OR REPLACE FUNCTION cleanup_session_players()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'closed' AND OLD.status = 'active' THEN
    DELETE FROM players WHERE session_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_cleanup_on_session_close
AFTER UPDATE OF status ON sessions
FOR EACH ROW
EXECUTE FUNCTION cleanup_session_players();
