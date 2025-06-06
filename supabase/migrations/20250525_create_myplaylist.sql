-- Migration: create myplaylist table for playlist analytics
create table if not exists myplaylist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  link text not null,
  visits jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now()
);



insert into myplaylist (name, link, visits) values
  ('Rainy Days', 'https://open.spotify.com/playlist/2Mo8ARi7sJpG5CA6BkwskE?pi=hGlOufjgT9q_h&nd=1&dlsi=2db0eb612cf64ff5', '{}'::jsonb),
  ('Sunshine Vibes', 'https://open.spotify.com/playlist/your-link-here', '{}'::jsonb),
  ('Twilight Echoes', 'https://open.spotify.com/playlist/your-link-here', '{}'::jsonb),
  ('Inner Bloom', 'https://open.spotify.com/playlist/3OE462mdMjOXJr0fb8DVX1', '{}'::jsonb),
  ('Sunday service', 'https://open.spotify.com/playlist/1ks9LciyUAowsj3LRm8JSk', '{}'::jsonb) ;

  ALTER TABLE myplaylist
ADD COLUMN IF NOT EXISTS lastupdatetime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;

UPDATE myplaylist SET lastupdatetime = CURRENT_TIMESTAMP;

insert into myplaylist (name, link, visits) values
  ('Inner Bloom', 'https://open.spotify.com/playlist/3OE462mdMjOXJr0fb8DVX1', '{}'::jsonb),
  ('Sunday service', 'https://open.spotify.com/playlist/1ks9LciyUAowsj3LRm8JSk', '{}'::jsonb) ;
