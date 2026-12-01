-- D10: a founder change and its audit record commit together. Staff identity and MFA
-- are verified by the app before it calls this server-secret RPC.
create function public.srv_founder_action(p_secret text, p_staff uuid, p_input jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  kind text := p_input->>'what';
  action_name text;
  metadata jsonb;
  queue_id uuid;
begin
  perform private.assert_secret(p_secret);
  if kind = 'capability' then
    if coalesce(p_input->>'status', '') not in ('not_reviewed','review_in_progress','ready','suspended','retired') then
      raise exception 'BAD_SETTING';
    end if;
    metadata := jsonb_build_object('country', p_input->>'country', 'feature', p_input->>'feature', 'status', p_input->>'status');
    perform public.srv_capability_set(p_secret, metadata->>'country', metadata->>'feature', metadata->>'status');
    action_name := 'admin_set_capability';
  elsif kind = 'flag' then
    if coalesce(p_input->>'key', '') not in ('ai_enabled','checkout_enabled')
       or jsonb_typeof(p_input->'enabled') is distinct from 'boolean'
       or (p_input->>'key' = 'checkout_enabled' and (p_input->>'enabled')::boolean) then
      raise exception 'BAD_SETTING';
    end if;
    metadata := jsonb_build_object('key', p_input->>'key', 'enabled', p_input->'enabled');
    perform public.srv_admin_set(p_secret, 'flag', metadata);
    action_name := 'admin_set_flag';
  elsif kind = 'monthly_limit_usd' then
    if jsonb_typeof(p_input->'value') is distinct from 'number'
       or (p_input->>'value')::numeric not between 0 and 10000 then
      raise exception 'BAD_SETTING';
    end if;
    metadata := jsonb_build_object('monthly_limit_usd', p_input->'value');
    perform public.srv_admin_set(p_secret, 'monthly_limit_micros', to_jsonb(round((p_input->>'value')::numeric * 1000000)::bigint));
    action_name := 'admin_set_limit';
  elsif kind = 'review_queue_item' then
    queue_id := (p_input->>'id')::uuid;
    update public.review_queue set reviewed_at = now()
    where id = queue_id and reviewed_at is null;
    if not found then
      return exists (select 1 from public.review_queue where id = queue_id);
    end if;
    metadata := jsonb_build_object('queue_id', queue_id);
    action_name := 'admin_review_queue_item';
  else
    raise exception 'BAD_SETTING';
  end if;
  perform public.srv_tx(p_secret, p_staff, jsonb_build_array(jsonb_build_object(
    'op','insert','table','audit_log','row',jsonb_build_object('action',action_name,'meta',metadata)
  )));
  return true;
end $$;

revoke all on function public.srv_founder_action(text, uuid, jsonb) from public, authenticated;
grant execute on function public.srv_founder_action(text, uuid, jsonb) to anon;

-- Review the oldest pending items first. Review history stays in the metadata audit log.
create function public.srv_founder_read(p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
  pending jsonb;
begin
  perform private.assert_secret(p_secret);
  result := public.srv_admin_read(p_secret);
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'kind', q.kind, 'ref', q.ref, 'created_at', q.created_at)
                            order by q.created_at, q.id), '[]'::jsonb)
  into pending
  from (select id, kind, ref, created_at from public.review_queue
        where reviewed_at is null order by created_at, id limit 100) q;
  return jsonb_set(result, '{review_queue}', pending);
end $$;

revoke all on function public.srv_founder_read(text) from public, authenticated;
grant execute on function public.srv_founder_read(text) to anon;
