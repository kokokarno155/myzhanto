/*
  # Create wishes table and policies

  1. New Tables
    - `wishes`
      - `id` (uuid, primary key)
      - `content` (text)
      - `author_name` (text)
      - `display_name_type` (text) - 'full', 'anonymous', or 'censored'
      - `created_at` (timestamp)
      - `likes` (integer)
      - `user_id` (uuid, foreign key to auth.users)

  2. Security
    - Enable RLS on `wishes` table
    - Add policies for:
      - Anyone can read wishes
      - Authenticated users can create wishes
      - Users can update their own wishes
*/

CREATE TABLE IF NOT EXISTS wishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  author_name text,
  display_name_type text NOT NULL CHECK (display_name_type IN ('full', 'anonymous', 'censored')),
  created_at timestamptz DEFAULT now(),
  likes integer DEFAULT 0,
  user_id uuid REFERENCES auth.users(id)
);

ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;

-- Policy to allow anyone to read wishes
CREATE POLICY "Anyone can read wishes"
  ON wishes
  FOR SELECT
  TO public
  USING (true);

-- Policy to allow authenticated users to create wishes
CREATE POLICY "Authenticated users can create wishes"
  ON wishes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own wishes
CREATE POLICY "Users can update own wishes"
  ON wishes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);