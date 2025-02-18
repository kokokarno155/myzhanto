DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns 
    WHERE table_name = 'stories'
      AND column_name = 'view_count'
  ) THEN
    ALTER TABLE stories ADD COLUMN view_count integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns 
    WHERE table_name = 'stories'
      AND column_name = 'view_cities'
  ) THEN
    ALTER TABLE stories ADD COLUMN view_cities jsonb DEFAULT '{}'::jsonb;
  END IF;
END$$;
