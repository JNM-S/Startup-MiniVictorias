-- Quick Capture · Bitácora de Micro-Victorias e Ideas al Vuelo
-- Misión 1: pega TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede correr varias veces: no borra la tabla ni duplica los datos de ejemplo.

create table if not exists registros (
  id         serial primary key,
  titulo     varchar(140) not null check (char_length(btrim(titulo)) > 0),
  categoria  varchar(20)  not null check (categoria in ('Código', 'Idea', 'Recurso')),
  prioridad  smallint     not null check (prioridad between 1 and 3),
  creado_en  timestamptz  not null default now()
);

-- RLS sin políticas: las llaves públicas de Supabase no pueden leer ni escribir.
-- Solo entra la API, que se conecta con el usuario dueño (DATABASE_URL).
alter table registros enable row level security;

-- Datos iniciales: solo se insertan si la tabla está vacía
insert into registros (titulo, categoria, prioridad)
select * from (values
  ('Configurar Session Pooler para evitar errores IPv6', 'Código', 3),
  ('Agregar botón de filtro rápido por categoría en móvil', 'Idea', 2),
  ('Guía oficial de GitHub Actions con Deploy Hooks', 'Recurso', 1)
) as v(titulo, categoria, prioridad)
where not exists (select 1 from registros);
