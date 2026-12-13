-- Lets the owner delete a PRX device (all installs of one PC) from the control center.
-- Removes the install rows and the code activations bound to this PC. The license codes themselves are kept.
create or replace function public.owner_prx_delete_pc(p_pc text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare ids text[];
begin
  if not is_owner() then raise exception 'not allowed'; end if;
  select coalesce(array_agg(i.install_id::text), '{}') into ids
    from prx_installs i where coalesce(i.hw, 'install:' || i.install_id::text) = p_pc;
  if coalesce(array_length(ids, 1), 0) = 0 then raise exception 'no such pc'; end if;
  delete from prx_activations a
   where a.install_id = any(ids) or (a.hw is not null and a.hw = p_pc);
  delete from prx_installs i where i.install_id::text = any(ids);
  insert into audit_log(action, target) values ('prx_delete_pc', p_pc);
end $function$;

revoke all on function public.owner_prx_delete_pc(text) from public, anon;
grant execute on function public.owner_prx_delete_pc(text) to authenticated;
