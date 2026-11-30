-- Preferred name (owner's 30 Nov 2026 message: "Hey, Alex" on Today, a working profile screen).
-- Optional; shown only to the person. Written through srv_tx like every other profile field.
-- Local only until the owner approves applying it to bloat-test.
alter table public.profiles
  add column preferred_name text
  check (preferred_name is null or (char_length(preferred_name) between 1 and 40 and preferred_name !~ '[[:cntrl:]]'));
