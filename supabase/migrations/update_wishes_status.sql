-- Add status column
ALTER TABLE wishes 
ADD COLUMN IF NOT EXISTS status INT DEFAULT 0;

-- Add scheduled_visibility_date column for delayed wishes
ALTER TABLE wishes
ADD COLUMN IF NOT EXISTS scheduled_visibility_date TIMESTAMP WITH TIME ZONE;
    