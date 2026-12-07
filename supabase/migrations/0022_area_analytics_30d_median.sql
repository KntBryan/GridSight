create or replace function public.admin_area_analytics()
returns table (
  area_id uuid,
  area_name text,
  city text,
  outages_last_30_days bigint,
  total_outages bigint,
  active_outages bigint,
  average_restoration_minutes numeric
)
language sql
stable
security definer
set search_path = public, auth
as $$
  select a.id,
         a.name,
         a.city,
         count(o.id) filter (where o.first_reported_at >= now() - interval '30 days'),
         count(o.id),
         count(o.id) filter (where o.status = 'active'),
         (
           percentile_cont(0.5) within group (
             order by greatest(0, extract(epoch from (o.restored_at - o.first_reported_at)) / 60.0)
           ) filter (
             where o.restored_at is not null
               and o.first_reported_at >= now() - interval '30 days'
           )
         )::numeric
  from public.areas a
  left join public.outages o on o.area_id = a.id
  where public.is_admin() and a.area_type = 'barangay'
  group by a.id, a.name, a.city
  order by count(o.id) filter (where o.first_reported_at >= now() - interval '30 days') desc, a.name;
$$;

revoke all on function public.admin_area_analytics() from public;
grant execute on function public.admin_area_analytics() to authenticated;
