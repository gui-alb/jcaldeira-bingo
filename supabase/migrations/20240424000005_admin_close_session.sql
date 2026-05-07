-- Allow admin users (from whitelist) to close any session,
-- not just sessions they created themselves.
CREATE POLICY "Admins can close any session" ON sessions FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM players p
    JOIN whitelist w ON w.student_number = p.student_number
    WHERE p.id = auth.uid() AND w.role = 'admin'
  )
);

-- Updated scoring function: no free center space, all 9 cells are phrases.
-- layout is TEXT[] with 9 valid UUID strings.
CREATE OR REPLACE FUNCTION calculate_player_score(p_player_id UUID)
RETURNS INT AS $$
DECLARE
    v_session_id UUID;
    v_layout     TEXT[];
    v_confirmed  UUID[];
    v_score      INT := 0;
    v_row        INT;
    v_col        INT;
    v_is_line    BOOLEAN;
BEGIN
    SELECT session_id, layout INTO v_session_id, v_layout
    FROM cards WHERE player_id = p_player_id;

    SELECT ARRAY_AGG(phrase_id) INTO v_confirmed
    FROM marks
    WHERE player_id = p_player_id
      AND session_id = v_session_id
      AND status = 'confirmed';

    -- +1 per confirmed mark
    v_score := COALESCE(ARRAY_LENGTH(v_confirmed, 1), 0);

    -- Rows
    FOR v_row IN 0..2 LOOP
        v_is_line := true;
        FOR v_col IN 0..2 LOOP
            IF NOT COALESCE(v_layout[v_row * 3 + v_col + 1]::UUID = ANY(v_confirmed), false) THEN
                v_is_line := false;
            END IF;
        END LOOP;
        IF v_is_line THEN v_score := v_score + 3; END IF;
    END LOOP;

    -- Columns
    FOR v_col IN 0..2 LOOP
        v_is_line := true;
        FOR v_row IN 0..2 LOOP
            IF NOT COALESCE(v_layout[v_row * 3 + v_col + 1]::UUID = ANY(v_confirmed), false) THEN
                v_is_line := false;
            END IF;
        END LOOP;
        IF v_is_line THEN v_score := v_score + 3; END IF;
    END LOOP;

    -- Main diagonal (0,0) (1,1) (2,2)
    IF COALESCE(v_layout[1]::UUID = ANY(v_confirmed), false) AND
       COALESCE(v_layout[5]::UUID = ANY(v_confirmed), false) AND
       COALESCE(v_layout[9]::UUID = ANY(v_confirmed), false) THEN
        v_score := v_score + 3;
    END IF;

    -- Anti diagonal (0,2) (1,1) (2,0)
    IF COALESCE(v_layout[3]::UUID = ANY(v_confirmed), false) AND
       COALESCE(v_layout[5]::UUID = ANY(v_confirmed), false) AND
       COALESCE(v_layout[7]::UUID = ANY(v_confirmed), false) THEN
        v_score := v_score + 3;
    END IF;

    -- Blackout (+5): all 9 confirmed
    IF COALESCE(ARRAY_LENGTH(v_confirmed, 1), 0) = 9 THEN
        v_score := v_score + 5;
    END IF;

    RETURN v_score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
