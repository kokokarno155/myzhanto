-- Add lastupdatetime column to stories table
ALTER TABLE stories 
ADD COLUMN IF NOT EXISTS lastupdatetime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;

-- Add lastupdatetime column to wishes table
ALTER TABLE wishes
ADD COLUMN IF NOT EXISTS lastupdatetime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;

-- Update existing rows to set initial value
UPDATE stories SET lastupdatetime = CURRENT_TIMESTAMP;
UPDATE wishes SET lastupdatetime = CURRENT_TIMESTAMP;
