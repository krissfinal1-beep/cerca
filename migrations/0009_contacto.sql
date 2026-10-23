create table if not exists contactos (
  id text primary key,
  nombre text not null,
  correo text not null,
  mensaje text not null,
  created_at timestamptz not null default now()
);
