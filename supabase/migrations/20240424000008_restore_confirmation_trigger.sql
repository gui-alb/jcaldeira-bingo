-- Restore phrase confirmation trigger.
-- Confirms a phrase when >= 50% of ALL players in the session have marked it.
-- This runs server-side on every mark INSERT, no external function needed.

CREATE OR REPLACE FUNCTION handle_mark_confirmation()
RETURNS TRIGGER AS $$
DECLARE
    v_total_players INT;
    v_marks_count   INT;
BEGIN
    SELECT COUNT(*) INTO v_total_players
    FROM players WHERE session_id = NEW.session_id;

    SELECT COUNT(*) INTO v_marks_count
    FROM marks WHERE session_id = NEW.session_id AND phrase_id = NEW.phrase_id;

    IF v_total_players > 0 AND (v_marks_count::FLOAT / v_total_players::FLOAT) >= 0.5 THEN
        UPDATE marks
        SET status = 'confirmed'
        WHERE session_id = NEW.session_id
          AND phrase_id = NEW.phrase_id
          AND status = 'pending';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_confirm_phrase ON marks;
CREATE TRIGGER trigger_confirm_phrase
AFTER INSERT ON marks
FOR EACH ROW
EXECUTE FUNCTION handle_mark_confirmation();
