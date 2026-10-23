alter table perfiles add column if not exists telefono text not null default '';
alter table solicitudes add column if not exists telefono text not null default '';
