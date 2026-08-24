create or replace function public.record_metro_line_snapshot(
  snapshot jsonb,
  observed_at timestamptz default now()
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  current_line text;
  current_status text;
  current_interrupted boolean;
  previous_state public.metro_line_state%rowtype;
begin
  if jsonb_typeof(snapshot) <> 'array' or jsonb_array_length(snapshot) <> 4 then
    raise exception 'A snapshot must contain exactly four lines';
  end if;

  if (select count(distinct value ->> 'line') from jsonb_array_elements(snapshot)) <> 4 then
    raise exception 'A snapshot must contain four distinct lines';
  end if;

  perform pg_advisory_xact_lock(hashtext('metro-live-time:line-snapshot'));

  for item in select value from jsonb_array_elements(snapshot)
  loop
    current_line := item ->> 'line';
    current_status := trim(coalesce(item ->> 'status', ''));
    current_interrupted := coalesce((item ->> 'interrupted')::boolean, false);

    if current_line is null
      or current_line not in ('Azul', 'Amarela', 'Verde', 'Vermelha')
      or current_status = '' then
      raise exception 'Invalid line snapshot item: %', item;
    end if;

    select *
      into previous_state
      from public.metro_line_state
      where line = current_line
      for update;

    if not found then
      insert into public.metro_line_state (
        line, interrupted, status_text, first_observed_at, last_observed_at, updated_at
      ) values (
        current_line, current_interrupted, current_status, observed_at, observed_at, now()
      );

      if current_interrupted then
        insert into public.metro_interruptions (
          line, started_at, initial_status, last_status, updated_at
        ) values (
          current_line, observed_at, current_status, current_status, now()
        );
      end if;
    else
      if not previous_state.interrupted and current_interrupted then
        insert into public.metro_interruptions (
          line, started_at, initial_status, last_status, updated_at
        ) values (
          current_line, observed_at, current_status, current_status, now()
        ) on conflict do nothing;
      elsif previous_state.interrupted and not current_interrupted then
        update public.metro_interruptions
          set ended_at = observed_at,
              last_status = previous_state.status_text,
              updated_at = now()
          where line = current_line and ended_at is null;
      elsif current_interrupted then
        update public.metro_interruptions
          set last_status = current_status,
              updated_at = now()
          where line = current_line and ended_at is null;
      end if;

      update public.metro_line_state
        set interrupted = current_interrupted,
            status_text = current_status,
            last_observed_at = observed_at,
            updated_at = now()
        where line = current_line;
    end if;
  end loop;
end;
$$;
