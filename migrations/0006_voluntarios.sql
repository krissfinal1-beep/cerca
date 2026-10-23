alter table perfiles add column if not exists foto text not null default '';
alter table perfiles add column if not exists disponible boolean not null default false;
alter table perfiles add column if not exists desde text not null default '14:00';
alter table perfiles add column if not exists hasta text not null default '18:00';
alter table perfiles add column if not exists dias text not null default 'hoy';
alter table perfiles add column if not exists disponible_el text not null default '';
