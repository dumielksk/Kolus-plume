-- Tarifs retenus (29/11/2026) : 20 000 / 50 000 / 120 000 GNF.
update public.packs set amount_gnf = 20000 where id = 'p10';
update public.packs set amount_gnf = 50000 where id = 'p40';
update public.packs set amount_gnf = 120000 where id = 'p120';
