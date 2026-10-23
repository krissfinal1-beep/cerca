create table if not exists perfiles (
  user_id text primary key,
  nombre text not null,
  zona text not null,
  frase text not null default ''
);

create table if not exists solicitudes (
  id text primary key,
  user_id text not null,
  titulo text not null,
  descripcion text not null,
  categoria text not null,
  cuando text not null,
  urgencia text not null,
  zona text not null,
  comarca text not null,
  lat double precision not null,
  lng double precision not null,
  whatsapp text not null default '',
  nota_privada text not null default '',
  estado text not null,
  ayudante_user_id text,
  ayudante_nombre text,
  ayudante_zona text,
  ayudante_frase text,
  ayudante_hechas integer,
  valoracion integer,
  created_at timestamptz not null default now()
);

create index if not exists solicitudes_user_id_idx on solicitudes (user_id);

create table if not exists mensajes (
  id text primary key,
  solicitud_id text not null,
  user_id text not null,
  autor text not null,
  texto text not null,
  created_at timestamptz not null default now()
);

create index if not exists mensajes_solicitud_idx on mensajes (solicitud_id);

