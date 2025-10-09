-- Add pause functionality to study_sessions table
ALTER TABLE study_sessions 
ADD COLUMN IF NOT EXISTS is_paused boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS paused_at timestamptz,
ADD COLUMN IF NOT EXISTS accumulated_duration integer DEFAULT 0;

-- Update existing sessions to have default values
UPDATE study_sessions 
SET is_paused = false, 
    paused_at = NULL, 
    accumulated_duration = COALESCE(duration, 0)
WHERE is_paused IS NULL OR paused_at IS NULL OR accumulated_duration IS NULL;

-- Add comments for clarity
COMMENT ON COLUMN study_sessions.is_paused IS 'Whether the session is currently paused';
COMMENT ON COLUMN study_sessions.paused_at IS 'Timestamp when the session was paused';
COMMENT ON COLUMN study_sessions.accumulated_duration IS 'Total accumulated study time in seconds (excluding paused time)';
