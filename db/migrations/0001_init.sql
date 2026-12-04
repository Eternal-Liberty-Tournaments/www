-- Eternal Liberty initial schema (plain Postgres). Run with psql or your host's SQL editor.
-- Only the backend connects to the database; browsers never hit these tables directly,
-- so Row Level Security (where supported) is enabled with no public policies (deny by default).

-- Staff-defined events: a name, venue and date window (the platform has no 'convention' link to group by).
create table events (
  slug              text primary key,                -- e.g. 'philadelphia-2027'
  name              text not null,
  venue             text not null,
  city              text not null,
  start_date        date not null,
  end_date          date not null,
  registration_url  text,                            -- badges/registration page on the tournament platform
  created_at        timestamptz not null default now()
);

-- Tournaments themselves come live from the tournament platform (only the organizer's own).
-- A tournament belongs to the event whose date window contains its venue-local start date.
-- This table only stores staff overrides; tournaments without a row use the defaults.
create table tournament_settings (
  tournament_id  text primary key,                 -- the tournament platform's ID (TopDeck TID today)
  is_main_event  boolean not null default true,    -- false = show under side events
  hidden         boolean not null default false,   -- true = never show (tests, private leagues)
  updated_at     timestamptz not null default now()
);

-- Every event pushed by a tournament platform, deduplicated by its event id (retries reuse it).
create table platform_events (
  id              text primary key,
  type            text not null,
  tournament_id   text,
  occurred_at_ms  bigint not null,
  payload         jsonb not null,
  received_at     timestamptz not null default now(),
  processed_at    timestamptz
);
create index on platform_events (tournament_id, occurred_at_ms);

-- Organizer notes shown on tournament pages and pushed to players.
create table notes (
  id             uuid primary key,
  tournament_id  text,
  tag            text not null,
  body           text not null,
  created_at     timestamptz not null default now()
);
create index on notes (tournament_id, created_at desc);

-- App users, linked to their tournament-platform account once player sign-in exists.
create table users (
  id                   uuid primary key default gen_random_uuid(),
  email                text unique,
  platform_user_id     text unique,
  display_name         text,
  created_at           timestamptz not null default now()
);

-- Device tokens for personal pushes ("you're at table 12"). Broadcasts use push topics instead.
create table device_tokens (
  token       text primary key,
  user_id     uuid references users(id) on delete cascade,
  platform    text not null check (platform in ('android', 'ios', 'web')),
  updated_at  timestamptz not null default now()
);

alter table events          enable row level security;
alter table tournament_settings enable row level security;
alter table platform_events enable row level security;
alter table notes           enable row level security;
alter table users           enable row level security;
alter table device_tokens   enable row level security;

-- Seed: Eternal Liberty Philadelphia. Its tournaments are picked up from the platform by date (Feb 5–7, 2027).
insert into events (slug, name, venue, city, start_date, end_date, registration_url) values
  ('philadelphia-2027', 'Eternal Liberty Philadelphia', 'Hamilton''s Hand', 'Philadelphia, PA',
   '2027-02-05', '2027-02-07', 'https://topdeck.gg/conventions/eternal-liberty-philadelphia/');
