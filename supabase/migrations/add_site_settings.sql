-- Stores small site-wide key/value settings (e.g. the default New/Old design mode).
-- Writes are only ever performed server-side (Netlify functions using the
-- service role key) after verifying the caller is an admin, so no
-- insert/update/delete policies are defined for anon/authenticated roles.
CREATE TABLE IF NOT EXISTS site_settings(
    key text NOT NULL,
    value text NOT NULL,
    updated_at timestamp with time zone DEFAULT now(),
    PRIMARY KEY(key)
);

INSERT INTO site_settings (key, value)
VALUES ('default_design_mode', 'classic')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read the current default design mode (needed to render the
-- correct theme for first-time visitors before they set an override).
CREATE POLICY "Allow public read of site settings" ON site_settings
  FOR SELECT
  USING (true);
