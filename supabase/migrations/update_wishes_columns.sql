ALTER TABLE wishes 
ADD COLUMN IF NOT EXISTS status INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS scheduled_visibility_date TIMESTAMPTZ;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS wishes_status_date_idx 
ON wishes(status, scheduled_visibility_date);
