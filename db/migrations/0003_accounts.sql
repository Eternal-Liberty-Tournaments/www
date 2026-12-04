-- Accounts: our own users, signed in through external providers (Google now; TopDeck and Apple later).
-- A user can link several providers; each provider's permanent id for the person ("subject") maps to one user.

-- users already exists (0001). Reshape it: emails can repeat across accounts (linking is explicit, never by
-- matching email), and provider ids move to user_identities.
alter table users drop constraint if exists users_email_key;
alter table users drop column if exists platform_user_id;
alter table users add column if not exists avatar_url text;

create table user_identities (
  user_id          uuid not null references users(id) on delete cascade,
  provider         text not null,                -- 'google', 'topdeck', 'apple'
  subject          text not null,                -- the provider's permanent id for this person
  email            text,                         -- as last reported by the provider
  created_at       timestamptz not null default now(),
  last_sign_in_at  timestamptz not null default now(),
  primary key (provider, subject)
);
create index on user_identities (user_id);

-- Roles. scope null = account-wide (admin). Later: role 'judge' with scope = a tournament or league id.
create table user_roles (
  user_id     uuid not null references users(id) on delete cascade,
  role        text not null check (role in ('admin', 'judge')),
  scope       text,
  granted_at  timestamptz not null default now()
);
create unique index user_roles_unique on user_roles (user_id, role, coalesce(scope, ''));

-- Sign-in in progress (between leaving for the provider and coming back). Short-lived.
create table login_attempts (
  state          text primary key,
  provider       text not null,
  code_verifier  text not null,
  return_to      text not null,
  expires_at     timestamptz not null
);

-- One-time codes handed to the site/app after sign-in, traded for a session. Stored hashed.
create table login_codes (
  code_hash   text primary key,
  user_id     uuid not null references users(id) on delete cascade,
  expires_at  timestamptz not null
);

-- Sessions (bearer tokens), stored hashed. Deleting a row signs that device out.
create table sessions (
  token_hash  text primary key,
  user_id     uuid not null references users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);
create index on sessions (user_id);

alter table user_identities enable row level security;
alter table user_roles      enable row level security;
alter table login_attempts  enable row level security;
alter table login_codes     enable row level security;
alter table sessions        enable row level security;

-- Make someone an admin after they've signed in once:
--   insert into user_roles (user_id, role)
--   select user_id, 'admin' from user_identities where provider = 'google' and email = 'name@example.com';
