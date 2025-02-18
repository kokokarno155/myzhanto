CREATE OR REPLACE FUNCTION login_admin(username text, password text)
RETURNS TABLE(id uuid, username text, email text, token text) AS $$
DECLARE
  admin_record RECORD;
  hashed_password text;
  is_valid boolean;
BEGIN
  SELECT * INTO admin_record FROM admins WHERE admins.username = username;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid username or password';
  END IF;

  SELECT crypt(password, admin_record.password) = admin_record.password INTO is_valid;

  IF NOT is_valid THEN
    RAISE EXCEPTION 'Invalid username or password';
  END IF;

  SELECT encode(gen_random_bytes(32), 'hex') INTO hashed_password;

  RETURN QUERY
  SELECT admin_record.id, admin_record.username, admin_record.email, hashed_password;
END;
$$ LANGUAGE plpgsql;
