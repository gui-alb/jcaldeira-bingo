-- Remove DB-level phrase confirmation trigger.
-- Confirmation logic is now handled by the Cloudflare Pages Function
-- at /api/confirm-phrase, which runs in real time on the backend.
DROP TRIGGER IF EXISTS trigger_confirm_phrase ON marks;
