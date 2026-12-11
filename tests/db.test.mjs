import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

// Simule le schéma auth de Supabase : auth.users, auth.uid() lu depuis un réglage de session, rôles.
const STUB = `
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
do $$ begin create role anon; create role authenticated; create role service_role; exception when duplicate_object then null; end $$;
`;

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
let db;
const as = async (uid) => db.exec(`select set_config('test.uid', '${uid ?? ""}', false)`);
const one = async (sql, params = []) => (await db.query(sql, params)).rows[0];
const credits = async (uid) => (await one("select credits from public.profiles where id = $1", [uid])).credits;
const throwsWith = async (fn, msg) => { await assert.rejects(fn, (e) => { assert.match(e.message, new RegExp(msg)); return true; }); };

test.before(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUB);
  await db.exec(readFileSync(new URL("../supabase/migrations/001_init.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/002_server_token.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/003_new_prices.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/004_prices_20_50_120.sql", import.meta.url), "utf8"));
  await db.exec(`insert into auth.users values ('${A}', 'a@test.gn'), ('${B}', 'admin@test.gn')`);
  await db.exec(`update public.profiles set is_admin = true where id = '${B}'`);
});

test("l'inscription crée un profil avec 3 crédits", async () => {
  assert.equal(await credits(A), 3);
  const ev = await one("select delta, reason from public.credit_events where user_id = $1", [A]);
  assert.deepEqual(ev, { delta: 3, reason: "signup_bonus" });
});

test("une réécriture débite, un échec rembourse", async () => {
  await as(A);
  const r = await one("select public.consume_credits(2, 1500, 'medical') as id");
  assert.equal(await credits(A), 1);
  await one("select public.finish_rewrite($1, false)", [r.id]);
  assert.equal(await credits(A), 3);
  await one("select public.finish_rewrite($1, false)", [r.id]); // deuxième appel sans effet
  assert.equal(await credits(A), 3);
  const r2 = await one("select public.consume_credits(1, 200, 'auto') as id");
  await one("select public.finish_rewrite($1, true)", [r2.id]);
  assert.equal(await credits(A), 2);
});

test("impossible de dépenser plus que son solde", async () => {
  await as(A);
  await throwsWith(() => db.query("select public.consume_credits(5, 5000, 'auto')"), "insufficient_credits");
  assert.equal(await credits(A), 2);
});

test("déclaration de paiement : prix imposé par la base, doublon refusé", async () => {
  await as(A);
  const p = await one("select * from public.create_purchase('p40', 'orange', '+224 620 00 00 00', 'OM123456')");
  assert.equal(p.amount_gnf, 50000);
  assert.equal(p.credits, 40);
  assert.equal(p.status, "pending_review");
  assert.match(p.reference, /^PL-[0-9A-F]{6}$/);
  await throwsWith(() => db.query("select * from public.create_purchase('p10', 'orange', '+224 620 00 00 00', 'om123456')"), "duplicate|unique");
  await throwsWith(() => db.query("select * from public.create_purchase('p999', 'orange', '+224 620000000', 'X12345')"), "invalid_pack");
});

test("seul l'admin valide, et une seule fois", async () => {
  await as(A);
  const p = await one("select id from public.purchases where transaction_id = 'OM123456'");
  await throwsWith(() => db.query("select * from public.review_purchase($1, true)", [p.id]), "forbidden");
  assert.equal(await credits(A), 2);
  await as(B);
  await one("select * from public.review_purchase($1, true)", [p.id]);
  assert.equal(await credits(A), 42);
  await throwsWith(() => db.query("select * from public.review_purchase($1, true)", [p.id]), "already_reviewed");
  assert.equal(await credits(A), 42);
});

test("un refus n'ajoute aucun crédit", async () => {
  await as(A);
  const p = await one("select * from public.create_purchase('p10', 'mtn', '+224 660 00 00 00', 'MTN-777')");
  await as(B);
  const r = await one("select * from public.review_purchase($1, false, 'Paiement introuvable')", [p.id]);
  assert.equal(r.status, "rejected");
  assert.equal(await credits(A), 42);
});

test("pas plus de 3 paiements en attente", async () => {
  await as(A);
  for (const t of ["TX-001", "TX-002", "TX-003"]) await one("select * from public.create_purchase('p10', 'orange', '+224 620000000', $1)", [t]);
  await throwsWith(() => db.query("select * from public.create_purchase('p10', 'orange', '+224 620000000', 'TX-004')"), "too_many_pending");
});

test("sans connexion, rien n'est possible", async () => {
  await as(null);
  await throwsWith(() => db.query("select public.consume_credits(1, 10, 'auto')"), "not_authenticated");
  await throwsWith(() => db.query("select * from public.create_purchase('p10', 'orange', '+224 620000000', 'Z-1')"), "not_authenticated");
});

test("clôture serveur : refusée sans le bon jeton", async () => {
  const TOKEN = "t".repeat(40);
  await db.exec(`insert into public.app_secrets values ('server_token', '${TOKEN}') on conflict (name) do update set value = excluded.value`);
  await as(A);
  const before = await credits(A);
  const r = await one("select public.consume_credits(1, 100, 'auto') as id");
  await throwsWith(() => db.query("select public.finish_rewrite_server($1, false, $2)", [r.id, "mauvais"]), "forbidden");
  await throwsWith(() => db.query("select public.finish_rewrite_server($1, false, $2)", [r.id, "x".repeat(40)]), "forbidden");
  assert.equal(await credits(A), before - 1);
  await one("select public.finish_rewrite_server($1, false, $2)", [r.id, TOKEN]);
  assert.equal(await credits(A), before);
});
