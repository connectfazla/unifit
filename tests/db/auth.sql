create schema neon_auth;
create table neon_auth."user" (
  id text primary key,
  email text unique not null,
  name text,
  role text
);
-- These are test-only stand-ins for restricted server credentials.
create role build_reader nologin;
create role app_runtime nologin;
