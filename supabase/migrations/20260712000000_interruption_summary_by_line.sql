drop function if exists public.get_metro_interruption_summary();

create function public.get_metro_interruption_summary()
returns table (
  last_24_hours bigint,
  last_7_days bigint,
  last_30_days bigint,
  line_breakdown jsonb,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with counts as (
    select
      line,
      count(*) filter (where started_at >= now() - interval '24 hours') as last_24_hours,
      count(*) filter (where started_at >= now() - interval '7 days') as last_7_days,
      count(*) filter (where started_at >= now() - interval '30 days') as last_30_days
    from public.metro_interruptions
    where started_at >= now() - interval '30 days'
    group by line
  )
  select
    coalesce(sum(last_24_hours), 0)::bigint,
    coalesce(sum(last_7_days), 0)::bigint,
    coalesce(sum(last_30_days), 0)::bigint,
    coalesce(
      jsonb_object_agg(
        line,
        jsonb_build_object(
          'last_24_hours', last_24_hours,
          'last_7_days', last_7_days,
          'last_30_days', last_30_days
        )
      ),
      '{}'::jsonb
    ),
    (select max(last_observed_at) from public.metro_line_state)
  from counts;
$$;

revoke all on function public.get_metro_interruption_summary() from public, anon, authenticated;
grant execute on function public.get_metro_interruption_summary() to service_role;
