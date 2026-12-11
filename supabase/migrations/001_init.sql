-- KOLUS Plume : schéma initial
-- Comptes, crédits, réécritures (sans stocker les textes) et achats manuels par mobile money.

create extension if not exists pgcrypto;

-- Profils : un par utilisateur, créé automatiquement à l'inscription avec 3 crédits offerts.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  credits integer not null default 3 check (credits >= 0),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Journal de tous les mouvements de crédits (achat, réécriture, remboursement, cadeau).
create table public.credit_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  delta integer not null,
  reason text not null check (reason in ('signup_bonus', 'purchase', 'rewrite', 'refund', 'admin_adjust')),
  ref_id uuid,
  created_at timestamptz not null default now()
);

-- Réécritures : seulement des métadonnées. Le texte n'est jamais enregistré.
create table public.rewrites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  words integer not null,
  credits integer not null,
  register text not null,
  status text not null default 'processing' check (status in ('processing', 'done', 'refunded')),
  created_at timestamptz not null default now()
);

-- Packs vendus. Les prix sont fixés ici, jamais par le navigateur.
create table public.packs (
  id text primary key,
  credits integer not null,
  amount_gnf integer not null,
  active boolean not null default true
);

insert into public.packs (id, credits, amount_gnf) values
  ('p10', 10, 10000),
  ('p40', 40, 30000),
  ('p120', 120, 75000);

-- Achats par paiement manuel : le client envoie l'argent, saisit l'ID de transaction, l'admin valide.
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pack_id text not null references public.packs (id),
  credits integer not null,
  amount_gnf integer not null,
  operator text not null check (operator in ('orange', 'mtn')),
  payer_phone text not null,
  transaction_id text not null,
  reference text not null unique,
  status text not null default 'pending_review' check (status in ('pending_review', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id)
);

create unique index purchases_operator_txn_unique on public.purchases (operator, lower(transaction_id));
create index purchases_status_idx on public.purchases (status, created_at desc);
create index credit_events_user_idx on public.credit_events (user_id, created_at desc);

-- Profil créé à l'inscription + bonus de bienvenue.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, credits) values (new.id, new.email, 3);
  insert into public.credit_events (user_id, delta, reason) values (new.id, 3, 'signup_bonus');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- Débite les crédits avant une réécriture. Renvoie l'id de la réécriture.
create or replace function public.consume_credits(p_credits integer, p_words integer, p_register text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  if p_credits < 1 or p_credits > 50 then raise exception 'invalid_amount'; end if;
  update public.profiles set credits = credits - p_credits
    where id = v_user and credits >= p_credits;
  if not found then raise exception 'insufficient_credits'; end if;
  insert into public.rewrites (user_id, words, credits, register)
    values (v_user, p_words, p_credits, left(p_register, 40))
    returning id into v_id;
  insert into public.credit_events (user_id, delta, reason, ref_id) values (v_user, -p_credits, 'rewrite', v_id);
  return v_id;
end;
$$;

-- Fin de réécriture : réussite ou remboursement si l'IA a échoué. Appelée uniquement côté serveur (clé secrète).
create or replace function public.finish_rewrite(p_rewrite uuid, p_success boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.rewrites;
begin
  select * into r from public.rewrites where id = p_rewrite for update;
  if not found or r.status <> 'processing' then return; end if;
  if p_success then
    update public.rewrites set status = 'done' where id = p_rewrite;
  else
    update public.rewrites set status = 'refunded' where id = p_rewrite;
    update public.profiles set credits = credits + r.credits where id = r.user_id;
    insert into public.credit_events (user_id, delta, reason, ref_id) values (r.user_id, r.credits, 'refund', p_rewrite);
  end if;
end;
$$;

-- Le client déclare un paiement envoyé. Le prix vient de la table packs.
create or replace function public.create_purchase(p_pack text, p_operator text, p_phone text, p_transaction text)
returns public.purchases
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_pack public.packs;
  v_row public.purchases;
  v_pending integer;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  select * into v_pack from public.packs where id = p_pack and active;
  if not found then raise exception 'invalid_pack'; end if;
  if p_operator not in ('orange', 'mtn') then raise exception 'invalid_operator'; end if;
  if length(trim(p_transaction)) < 4 or length(p_transaction) > 64 then raise exception 'invalid_transaction'; end if;
  if length(regexp_replace(p_phone, '\D', '', 'g')) < 8 then raise exception 'invalid_phone'; end if;
  select count(*) into v_pending from public.purchases where user_id = v_user and status = 'pending_review';
  if v_pending >= 3 then raise exception 'too_many_pending'; end if;
  insert into public.purchases (user_id, pack_id, credits, amount_gnf, operator, payer_phone, transaction_id, reference)
    values (v_user, v_pack.id, v_pack.credits, v_pack.amount_gnf, p_operator, left(trim(p_phone), 32), trim(p_transaction),
            'PL-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)))
    returning * into v_row;
  return v_row;
end;
$$;

-- Validation ou refus par l'admin.
create or replace function public.review_purchase(p_id uuid, p_approve boolean, p_note text default null)
returns public.purchases
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.purchases;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into v_row from public.purchases where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if v_row.status <> 'pending_review' then raise exception 'already_reviewed'; end if;
  update public.purchases
    set status = case when p_approve then 'approved' else 'rejected' end,
        admin_note = left(p_note, 300), reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_id returning * into v_row;
  if p_approve then
    update public.profiles set credits = credits + v_row.credits where id = v_row.user_id;
    insert into public.credit_events (user_id, delta, reason, ref_id) values (v_row.user_id, v_row.credits, 'purchase', v_row.id);
  end if;
  return v_row;
end;
$$;

-- Sécurité ligne par ligne : chacun ne voit que ses données, l'admin voit les achats.
alter table public.profiles enable row level security;
alter table public.credit_events enable row level security;
alter table public.rewrites enable row level security;
alter table public.packs enable row level security;
alter table public.purchases enable row level security;

create policy "profil personnel" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "mouvements personnels" on public.credit_events for select using (user_id = auth.uid());
create policy "réécritures personnelles" on public.rewrites for select using (user_id = auth.uid());
create policy "packs publics" on public.packs for select using (active);
create policy "achats personnels ou admin" on public.purchases for select using (user_id = auth.uid() or public.is_admin());

-- Aucune écriture directe depuis le navigateur : tout passe par les fonctions ci-dessus.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;
revoke all on function public.finish_rewrite(uuid, boolean) from public, anon, authenticated;
grant execute on function public.finish_rewrite(uuid, boolean) to service_role;
revoke all on function public.consume_credits(integer, integer, text) from public, anon;
grant execute on function public.consume_credits(integer, integer, text) to authenticated;
revoke all on function public.create_purchase(text, text, text, text) from public, anon;
grant execute on function public.create_purchase(text, text, text, text) to authenticated;
revoke all on function public.review_purchase(uuid, boolean, text) from public, anon;
grant execute on function public.review_purchase(uuid, boolean, text) to authenticated;

-- Pour devenir admin (à lancer une fois dans l'éditeur SQL, avec votre e-mail) :
-- update public.profiles set is_admin = true where email = 'votre@email';
