-- Eternal Liberty initial schema (plain Postgres). Run with psql or your host's SQL editor.
-- Only the backend connects to the database; browsers never hit these tables directly,
-- so Row Level Security (where supported) is enabled with no public policies (deny by default).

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

create table tournaments (
  id               text primary key,                 -- the tournament platform's ID (TopDeck TID today)
  event_slug       text not null references events(slug) on delete cascade,
  name             text not null,
  format           text not null,
  starts_at_local  timestamp not null,               -- venue-local time, as shown on the schedule
  entry_fee_cents  int,
  player_cap       int,
  is_main_event    boolean not null default true,
  created_at       timestamptz not null default now()
);
create index on tournaments (event_slug);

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
  tournament_id  text references tournaments(id) on delete cascade,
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
alter table tournaments     enable row level security;
alter table platform_events enable row level security;
alter table notes           enable row level security;
alter table users           enable row level security;
alter table device_tokens   enable row level security;

-- Seed: Eternal Liberty Philadelphia (tournament IDs from the current eternal-liberty.com links)
insert into events (slug, name, venue, city, start_date, end_date, registration_url) values
  ('philadelphia-2027', 'Eternal Liberty Philadelphia', 'Hamilton''s Hand', 'Philadelphia, PA',
   '2027-02-05', '2027-02-07', 'https://topdeck.gg/conventions/eternal-liberty-philadelphia/');

insert into tournaments (id, event_slug, name, format, starts_at_local, entry_fee_cents, player_cap) values
  ('eternal-liberty-philadelphia-legacy-main-event-10000', 'philadelphia-2027',
   'The Philadelphia Legacy Championship', 'Legacy', '2027-02-06 10:30', 10000, 128),
  ('premodern-main-event-sun', 'philadelphia-2027',
   'Old City Premodern Open', 'Premodern', '2027-02-07 09:30', 10000, 128),
  ('vintage-main-sunday', 'philadelphia-2027',
   'The Independence Vintage Classic', 'Vintage', '2027-02-07 10:30', 25000, 64);
