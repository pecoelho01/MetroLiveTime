revoke all on function public.set_mobile_notification_preferences(text, boolean, text, text[]) from public, anon, authenticated, service_role;
revoke all on function public.record_mobile_line_notification_snapshot(jsonb, timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.claim_mobile_notification_event(uuid, integer) from public, anon, authenticated, service_role;
revoke all on function public.record_mobile_notification_delivery_result(bigint, uuid, text[], text[], text[], text) from public, anon, authenticated, service_role;
revoke all on function public.claim_mobile_notification_receipts(uuid, integer, integer, integer) from public, anon, authenticated, service_role;
revoke all on function public.record_mobile_notification_receipt_results(uuid, text[], text[], text[], text[], text) from public, anon, authenticated, service_role;

drop function if exists public.set_mobile_notification_preferences(text, boolean, text, text[]);
drop function if exists public.record_mobile_line_notification_snapshot(jsonb, timestamptz);
drop function if exists public.claim_mobile_notification_event(uuid, integer);
drop function if exists public.record_mobile_notification_delivery_result(bigint, uuid, text[], text[], text[], text);
drop function if exists public.claim_mobile_notification_receipts(uuid, integer, integer, integer);
drop function if exists public.record_mobile_notification_receipt_results(uuid, text[], text[], text[], text[], text);

drop table if exists public.mobile_notification_deliveries;
drop table if exists public.mobile_notification_outbox;
drop table if exists public.mobile_line_notification_state;
drop table if exists public.mobile_line_notification_subscriptions;
drop table if exists public.mobile_notification_devices;
