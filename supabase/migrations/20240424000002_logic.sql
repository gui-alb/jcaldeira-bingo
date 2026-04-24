-- Function to confirm phrases based on the 50% rule
CREATE OR REPLACE FUNCTION handle_mark_confirmation()
RETURNS TRIGGER AS $$
DECLARE
    eligible_players_count INT;
    marks_count INT;
BEGIN
    SELECT COUNT(*) INTO eligible_players_count
    FROM cards
    WHERE session_id = NEW.session_id
      AND NEW.phrase_id = ANY(layout);

    SELECT COUNT(*) INTO marks_count
    FROM marks
    WHERE session_id = NEW.session_id
      AND phrase_id = NEW.phrase_id;

    IF (marks_count::FLOAT / NULLIF(eligible_players_count, 0)::FLOAT) >= 0.5 THEN
        UPDATE marks
        SET status = 'confirmed'
        WHERE session_id = NEW.session_id
          AND phrase_id = NEW.phrase_id
          AND status = 'pending';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for confirmation
DROP TRIGGER IF EXISTS trigger_confirm_phrase ON marks;
CREATE TRIGGER trigger_confirm_phrase
AFTER INSERT ON marks
FOR EACH ROW
EXECUTE FUNCTION handle_mark_confirmation();

-- Updated Score Function for 3x3
CREATE OR REPLACE FUNCTION calculate_player_score(p_player_id UUID)
RETURNS INT AS $$
DECLARE
    v_session_id UUID;
    v_layout UUID[];
    v_confirmed_phrase_ids UUID[];
    v_score INT := 0;
    v_row INT;
    v_col INT;
    v_is_line BOOLEAN;
    v_all_marked BOOLEAN := true;
BEGIN
    SELECT session_id, layout INTO v_session_id, v_layout
    FROM cards
    WHERE player_id = p_player_id;

    SELECT ARRAY_AGG(phrase_id) INTO v_confirmed_phrase_ids
    FROM marks
    WHERE player_id = p_player_id
      AND session_id = v_session_id
      AND status = 'confirmed';

    -- +1 per mark
    v_score := COALESCE(ARRAY_LENGTH(v_confirmed_phrase_ids, 1), 0);

    -- Rows (3x3)
    FOR v_row IN 0..2 LOOP
        v_is_line := true;
        FOR v_col IN 0..2 LOOP
            IF (v_row * 3 + v_col) <> 4 AND NOT (COALESCE(v_layout[v_row * 3 + v_col + 1] = ANY(v_confirmed_phrase_ids), false)) THEN
                v_is_line := false;
                v_all_marked := false;
            END IF;
        END LOOP;
        IF v_is_line THEN v_score := v_score + 3; END IF;
    END LOOP;

    -- Columns (3x3)
    FOR v_col IN 0..2 LOOP
        v_is_line := true;
        FOR v_row IN 0..2 LOOP
            IF (v_row * 3 + v_col) <> 4 AND NOT (COALESCE(v_layout[v_row * 3 + v_col + 1] = ANY(v_confirmed_phrase_ids), false)) THEN
                v_is_line := false;
            END IF;
        END LOOP;
        IF v_is_line THEN v_score := v_score + 3; END IF;
    END LOOP;

    -- Diagonals (3x3)
    -- Main
    IF (COALESCE(v_layout[1] = ANY(v_confirmed_phrase_ids), false) OR 0=4) AND 
       (COALESCE(v_layout[5] = ANY(v_confirmed_phrase_ids), false) OR 4=4) AND 
       (COALESCE(v_layout[9] = ANY(v_confirmed_phrase_ids), false) OR 8=4) THEN
        v_score := v_score + 3;
    END IF;
    -- Anti
    IF (COALESCE(v_layout[3] = ANY(v_confirmed_phrase_ids), false) OR 2=4) AND 
       (COALESCE(v_layout[5] = ANY(v_confirmed_phrase_ids), false) OR 4=4) AND 
       (COALESCE(v_layout[7] = ANY(v_confirmed_phrase_ids), false) OR 6=4) THEN
        v_score := v_score + 3;
    END IF;

    -- Blackout (+5)
    IF v_all_marked THEN v_score := v_score + 5; END IF;

    RETURN v_score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update score when a mark is confirmed or deleted
CREATE OR REPLACE FUNCTION update_player_score_on_mark_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        UPDATE players SET score = calculate_player_score(OLD.player_id) WHERE id = OLD.player_id;
        RETURN OLD;
    ELSIF (NEW.status = 'confirmed') THEN
        UPDATE players p
        SET score = calculate_player_score(p.id)
        FROM marks m
        WHERE p.id = m.player_id
          AND m.session_id = NEW.session_id
          AND m.phrase_id = NEW.phrase_id
          AND m.status = 'confirmed';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_score ON marks;
CREATE TRIGGER trigger_update_score
AFTER UPDATE OF status OR DELETE ON marks
FOR EACH ROW
EXECUTE FUNCTION update_player_score_on_mark_change();
