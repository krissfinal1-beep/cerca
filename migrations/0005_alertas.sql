alter table perfiles add column if not exists alertas boolean not null default true;

create table if not exists avisos (
  id text primary key,
  user_id text not null,
  solicitud_id text not null,
  titulo text not null,
  zona text not null,
  leida boolean not null default false,
  created_at timestamptz not null default now()
);
