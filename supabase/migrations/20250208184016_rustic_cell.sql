/*
  # Update wishes table RLS policies

  1. Changes
    - Add policy to allow authenticated users to insert wishes without user_id check
    - Make user_id column nullable to support anonymous wishes
  
  2. Security
    - Maintain read access for everyone
    - Allow authenticated users to create wishes
*/

-- Make user_id nullable
ALTER TABLE wishes ALTER COLUMN user_id DROP NOT NULL;

-- Drop existing insert policy if exists
DROP POLICY IF EXISTS "Authenticated users can create wishes" ON wishes;

-- Create new insert policy
CREATE POLICY "Anyone can create wishes"
  ON wishes
  FOR INSERT
  TO public
  WITH CHECK (true);