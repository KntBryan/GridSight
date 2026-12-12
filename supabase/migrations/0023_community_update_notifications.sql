alter type public.notification_kind add value if not exists 'update';

alter table public.notifications
  add column if not exists update_id uuid references public.community_updates(id) on delete set null;

alter table public.notifications
  drop constraint if exists notifications_user_outage_kind_unique;

drop index if exists public.notifications_user_outage_kind_unique;

create unique index if not exists notifications_user_outage_kind_unique
  on public.notifications (user_id, outage_id, kind)
  where outage_id is not null and update_id is null;

create unique index if not exists notifications_user_update_unique
  on public.notifications (user_id, update_id)
  where update_id is not null;

-- Keep cluster_recent_reports() compatible with the partial unique index above.
create or replace function public.cluster_recent_reports()
returns integer
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  v_report record;
  v_center extensions.geography(point, 4326);
  v_outage_id uuid;
  v_attached integer := 0;
  v_report_count integer;
  v_recent_count integer;
  v_restored_count integer;
  v_previous_status public.outage_status;
  v_next_status public.outage_status;
begin
  perform pg_advisory_xact_lock(hashtext('gridsight-cluster-reports'));

  for v_report in
        select r.id, r.user_id, r.area_id, r.status, r.location, r.created_at,
          a.location as area_location, a.name as area_name
    from public.reports r
    join public.areas a on a.id = r.area_id
    where r.outage_id is null and r.created_at >= now() - interval '15 minutes'
      and r.verification_status <> 'dismissed'
    order by r.created_at asc
    for update of r skip locked
  loop
    v_center := coalesce(v_report.location, v_report.area_location);
    v_outage_id := null;

    select o.id, o.status into v_outage_id, v_previous_status
    from public.outages o
    where o.area_id = v_report.area_id
      and o.status in ('unconfirmed', 'active')
      and o.first_reported_at >= now() - interval '15 minutes'
      and extensions.st_dwithin(o.center, v_center, 500)
    order by o.center <-> v_center
    limit 1
    for update;

    if v_outage_id is null then
      insert into public.outages (area_id, center, status, report_count, first_reported_at)
      values (v_report.area_id, v_center, 'unconfirmed', 0, v_report.created_at)
      returning id into v_outage_id;
      v_previous_status := 'unconfirmed';

      insert into public.notifications (user_id, outage_id, kind, message)
      select ua.user_id, v_outage_id, 'outage_reported', 'A new outage report was received in ' || v_report.area_name || '.'
      from public.user_areas ua
      join public.profiles p on p.id = ua.user_id
      where ua.area_id = v_report.area_id and ua.notifications_enabled and p.notifications_enabled
      on conflict (user_id, outage_id, kind) where outage_id is not null and update_id is null do nothing;
    end if;

    update public.reports set outage_id = v_outage_id where id = v_report.id and outage_id is null;
    if not found then continue; end if;

    select count(*) into v_report_count from public.reports
    where outage_id = v_outage_id and verification_status <> 'dismissed';
    select count(*), count(*) filter (where status = 'restored')
      into v_recent_count, v_restored_count
    from public.reports
    where outage_id = v_outage_id and verification_status <> 'dismissed'
      and created_at >= now() - interval '60 minutes';

    v_next_status := case
      when v_recent_count >= 3 and v_restored_count::numeric / nullif(v_recent_count, 0) >= 0.6 then 'restored'::public.outage_status
      when v_report_count >= 3 then 'active'::public.outage_status
      else v_previous_status
    end;

    update public.outages
    set report_count = v_report_count,
        status = v_next_status,
        restored_at = case when v_next_status = 'restored' then coalesce(restored_at, now()) else null end
    where id = v_outage_id;

    if v_next_status = 'restored' and v_previous_status <> 'restored' then
      insert into public.notifications (user_id, outage_id, kind, message)
      select ua.user_id, v_outage_id, 'outage_restored', 'Power appears to be restored in ' || v_report.area_name || '.'
      from public.user_areas ua
      join public.profiles p on p.id = ua.user_id
      where ua.area_id = v_report.area_id and ua.notifications_enabled and p.notifications_enabled
      on conflict (user_id, outage_id, kind) where outage_id is not null and update_id is null do nothing;
    end if;

    v_attached := v_attached + 1;
  end loop;

  return v_attached;
end;
$$;

revoke all on function public.cluster_recent_reports() from public, anon, authenticated;
grant execute on function public.cluster_recent_reports() to service_role;
