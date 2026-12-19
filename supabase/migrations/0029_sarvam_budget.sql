-- Seconds of audio sent to Sarvam since a moment (all shops): the `hear` function stops before the credit runs out.
-- Service role only: shops never see each other's usage.
create or replace function public.sarvam_seconds(p_from timestamptz)
returns numeric language sql stable security definer set search_path to '' as $$
  select coalesce(sum(coalesce((meta->>'secs')::numeric, 8)), 0)
  from public.usage_events where kind = 'hear' and (meta->>'ok')::boolean and at >= p_from
$$;
revoke all on function public.sarvam_seconds(timestamptz) from public, anon, authenticated;
create index if not exists usage_events_kind_at on public.usage_events (kind, at);
