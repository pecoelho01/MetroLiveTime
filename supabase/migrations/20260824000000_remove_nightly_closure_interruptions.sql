delete from public.metro_interruptions
where ended_at is not null
  and (started_at at time zone 'Europe/Lisbon')::time >= time '00:00'
  and (started_at at time zone 'Europe/Lisbon')::time < time '05:00'
  and (
    btrim(initial_status) ~* '^linha (azul|amarela|verde|vermelha):?[[:space:]]+encerrad[ao]$'
    or btrim(initial_status) ~* '^linha (azul|amarela|verde|vermelha):?[[:space:]]+servi[cç]o encerrad[ao]$'
  );
