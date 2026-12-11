-- Server token: lets the site's server close a rewrite (done or refunded)
-- without the Supabase secret key. The token is stored here, in a table no client can read,
-- and in the SERVER_TOKEN variable on Vercel.
create table if not exists public.app_secrets (
  name text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from public, anon, authenticated;

create or replace function public.finish_rewrite_server(p_rewrite uuid, p_success boolean, p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
begin
  select value into v_expected from public.app_secrets where name = 'server_token';
  if v_expected is null or p_token is null or length(p_token) < 32 or p_token <> v_expected then
    raise exception 'forbidden';
  end if;
  perform public.finish_rewrite(p_rewrite, p_success);
end;
$$;

revoke all on function public.finish_rewrite_server(uuid, boolean, text) from public, anon;
grant execute on function public.finish_rewrite_server(uuid, boolean, text) to authenticated, service_role;
