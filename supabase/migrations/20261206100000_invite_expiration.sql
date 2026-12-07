-- Add expiration timestamp to invite_codes (Spec 027 / T-01)

alter table public.invite_codes
  add column if not exists expires_at timestamptz;
