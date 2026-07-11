create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

do $$
declare
  existing_job_id bigint;
begin
  select jobid
    into existing_job_id
    from cron.job
    where jobname = 'monitor-metro-interruptions';

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;
end;
$$;

select cron.schedule(
  'monitor-metro-interruptions',
  '* * * * *',
  $job$
    select net.http_post(
      url := 'https://yqjizvzqpzkrxvlowpnq.supabase.co/functions/v1/monitor-interruptions',
      headers := jsonb_build_object(
        'content-type', 'application/json',
        'x-cron-secret', (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'metro_interruption_cron_secret'
        )
      ),
      body := jsonb_build_object('scheduled_at', now())
    ) as request_id;
  $job$
);
