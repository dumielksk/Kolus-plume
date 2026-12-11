-- Nouveaux tarifs (29/11/2026) : 2 000 GNF le crédit au pack de 10.
update public.packs set amount_gnf = 20000 where id = 'p10';
update public.packs set amount_gnf = 60000 where id = 'p40';
update public.packs set amount_gnf = 150000 where id = 'p120';
