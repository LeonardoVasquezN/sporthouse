-- Sport House Gym: tablas, permisos y funciones de cobro.

-- ============================================================
-- 1. Ayudas internas (esquema que no se publica en la API)
-- ============================================================
create schema privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

-- "Hoy" siempre en hora de Lima.
create function privado.hoy()
returns date
language sql stable
set search_path = ''
as $$ select (now() at time zone 'America/Lima')::date $$;

-- ============================================================
-- 2. Tablas
-- ============================================================
create table public.perfiles (
  id        uuid primary key references auth.users (id) on delete restrict,
  nombre    text not null check (length(trim(nombre)) > 0),
  rol       text not null check (rol in ('duena', 'recepcion')),
  activo    boolean not null default true,
  creado_en timestamptz not null default now()
);

create table public.planes (
  id             bigint generated always as identity primary key,
  nombre         text not null unique check (length(trim(nombre)) > 0),
  precio         numeric(8, 2) not null check (precio > 0),
  duracion_meses integer check (duracion_meses > 0),
  duracion_dias  integer check (duracion_dias > 0),
  es_pase_diario boolean not null default false,
  activo         boolean not null default true,
  creado_en      timestamptz not null default now(),
  -- La duración va en meses o en días, nunca en ambos.
  constraint planes_una_duracion check (num_nonnulls(duracion_meses, duracion_dias) = 1),
  constraint planes_pase_un_dia check (not es_pase_diario or coalesce(duracion_dias, 0) = 1)
);

create table public.socios (
  id                  uuid primary key default gen_random_uuid(),
  nombre              text not null check (length(trim(nombre)) > 0),
  celular             text not null check (celular ~ '^9[0-9]{8}$'),
  plan_id             bigint not null references public.planes (id),
  vencimiento_inicial date,
  activo              boolean not null default true,
  creado_por          uuid default auth.uid() references public.perfiles (id),
  creado_en           timestamptz not null default now()
);

create table public.pagos (
  id               uuid primary key default gen_random_uuid(),
  -- La genera la pantalla una vez por cobro: evita duplicados por doble toque.
  clave_unica      uuid not null unique,
  socio_id         uuid references public.socios (id),
  plan_id          bigint not null references public.planes (id),
  -- Plan que tenía el socio antes, para devolverlo si el pago se anula.
  plan_anterior_id bigint references public.planes (id),
  es_pase_diario   boolean not null,
  monto            numeric(8, 2) not null check (monto > 0),
  metodo           text not null check (metodo in ('yape', 'efectivo')),
  inicio           date not null,
  fin              date not null,
  fecha            date not null,          -- día de caja, en hora de Lima
  pagado_en        timestamptz not null,
  registrado_por   uuid not null references public.perfiles (id),
  anulado_por      uuid references public.perfiles (id),
  anulado_en       timestamptz,
  motivo_anulacion text check (length(trim(motivo_anulacion)) >= 3),
  constraint pagos_periodo_valido check (fin >= inicio),
  constraint pagos_socio_obligatorio check (socio_id is not null or es_pase_diario),
  constraint pagos_anulacion_completa
    check (num_nonnulls(anulado_por, anulado_en, motivo_anulacion) in (0, 3))
);

create index socios_plan_id_idx on public.socios (plan_id);
create index socios_creado_por_idx on public.socios (creado_por);
create index pagos_fecha_idx on public.pagos (fecha, pagado_en desc);
create index pagos_socio_idx on public.pagos (socio_id, fin desc);
create index pagos_plan_id_idx on public.pagos (plan_id);
create index pagos_plan_anterior_id_idx on public.pagos (plan_anterior_id);
create index pagos_registrado_por_idx on public.pagos (registrado_por);
create index pagos_anulado_por_idx on public.pagos (anulado_por);

-- ============================================================
-- 3. Rol de quien está conectado
-- ============================================================
-- Devuelve null si no hay sesión, no hay perfil o el perfil está inactivo.
create function privado.mi_rol()
returns text
language sql stable security definer
set search_path = ''
as $$
  select p.rol from public.perfiles p
  where p.id = (select auth.uid()) and p.activo
$$;

-- ============================================================
-- 4. Reglas de socios
-- ============================================================
create function privado.validar_socio()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.planes p where p.id = new.plan_id and p.es_pase_diario) then
    raise exception 'El pase diario no puede ser el plan habitual de un socio';
  end if;

  -- auth.uid() es null solo al administrar la base directamente.
  if tg_op = 'UPDATE'
     and new.vencimiento_inicial is distinct from old.vencimiento_inicial
     and (select auth.uid()) is not null
     and privado.mi_rol() is distinct from 'duena' then
    raise exception 'Solo la dueña puede cambiar el vencimiento inicial'
      using errcode = '42501';
  end if;

  return new;
end
$$;

create trigger validar_socio
before insert or update on public.socios
for each row execute function privado.validar_socio();

-- ============================================================
-- 5. Estado de cada socio, siempre calculado por fecha
-- ============================================================
create view public.socios_estado
with (security_invoker = true)
as
select
  s.id, s.nombre, s.celular, s.activo, s.vencimiento_inicial,
  s.plan_id, p.nombre as plan, p.precio,
  v.vencimiento,
  v.vencimiento - h.hoy as dias_restantes,
  case
    when v.vencimiento is null then 'sin_pago'
    when v.vencimiento < h.hoy then 'vencido'
    when v.vencimiento <= h.hoy + 3 then 'vence_pronto'
    else 'al_dia'
  end as estado
from public.socios s
join public.planes p on p.id = s.plan_id
cross join (select privado.hoy() as hoy) h
cross join lateral (
  select greatest(s.vencimiento_inicial, max(g.fin)) as vencimiento
  from public.pagos g
  where g.socio_id = s.id and g.anulado_en is null and not g.es_pase_diario
) v;

-- ============================================================
-- 6. Registrar pago
-- ============================================================
create function public.registrar_pago(
  p_clave    uuid,
  p_plan_id  bigint,
  p_metodo   text,
  p_socio_id uuid default null
)
returns public.pagos
language plpgsql security definer
set search_path = ''
as $$
declare
  v_pago   public.pagos;
  v_plan   public.planes;
  v_socio  public.socios;
  v_ahora  timestamptz;
  v_hoy    date;
  v_inicio date;
  v_fin    date;
begin
  if privado.mi_rol() is null then
    raise exception 'No tienes permiso para registrar pagos' using errcode = '42501';
  end if;
  if p_clave is null then
    raise exception 'Falta la clave del cobro';
  end if;
  if p_metodo is null or p_metodo not in ('yape', 'efectivo') then
    raise exception 'El método debe ser yape o efectivo';
  end if;

  -- Doble toque: el segundo espera al primero y recibe el mismo pago.
  perform pg_advisory_xact_lock(hashtextextended(p_clave::text, 0));
  select * into v_pago from public.pagos where clave_unica = p_clave;
  if found then
    if v_pago.registrado_por is distinct from (select auth.uid())
       or v_pago.plan_id is distinct from p_plan_id
       or v_pago.metodo is distinct from p_metodo
       or v_pago.socio_id is distinct from p_socio_id then
      raise exception 'Esta clave ya se usó en otro cobro';
    end if;
    return v_pago;
  end if;

  select * into v_plan from public.planes where id = p_plan_id and activo;
  if not found then
    raise exception 'El plan no existe o está inactivo';
  end if;

  if p_socio_id is not null then
    -- Bloquea al socio: dos cobros a la vez se procesan uno tras otro.
    select * into v_socio from public.socios where id = p_socio_id for update;
    if not found then
      raise exception 'El socio no existe';
    end if;
  elsif not v_plan.es_pase_diario then
    raise exception 'Elige un socio para cobrar este plan';
  end if;

  v_ahora := clock_timestamp();
  v_hoy := (v_ahora at time zone 'America/Lima')::date;

  if v_plan.es_pase_diario then
    v_inicio := v_hoy;
    v_fin := v_hoy;
  else
    -- Al día: continúa desde su vencimiento. Vencido o nuevo: empieza hoy.
    select greatest(v_hoy, v_socio.vencimiento_inicial, max(g.fin)) into v_inicio
    from public.pagos g
    where g.socio_id = p_socio_id and g.anulado_en is null and not g.es_pase_diario;

    v_fin := (v_inicio + make_interval(
      months => coalesce(v_plan.duracion_meses, 0),
      days   => coalesce(v_plan.duracion_dias, 0)
    ))::date;
  end if;

  insert into public.pagos (
    clave_unica, socio_id, plan_id, plan_anterior_id, es_pase_diario, monto,
    metodo, inicio, fin, fecha, pagado_en, registrado_por
  ) values (
    p_clave, p_socio_id, v_plan.id,
    case when not v_plan.es_pase_diario then v_socio.plan_id end,
    v_plan.es_pase_diario, v_plan.precio,
    p_metodo, v_inicio, v_fin, v_hoy, v_ahora, (select auth.uid())
  )
  returning * into v_pago;

  -- Si paga un plan, ese pasa a ser su plan habitual y vuelve a estar activo.
  if not v_plan.es_pase_diario then
    update public.socios set plan_id = v_plan.id, activo = true where id = p_socio_id;
  end if;

  return v_pago;
end
$$;

-- ============================================================
-- 7. Anular pago (solo la dueña)
-- ============================================================
create function public.anular_pago(p_pago_id uuid, p_motivo text)
returns public.pagos
language plpgsql security definer
set search_path = ''
as $$
declare
  v_pago public.pagos;
begin
  if privado.mi_rol() is distinct from 'duena' then
    raise exception 'Solo la dueña puede anular pagos' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then
    raise exception 'Escribe el motivo de la anulación';
  end if;

  -- Mismo orden de bloqueo que registrar_pago: primero el socio.
  perform 1 from public.socios
  where id = (select socio_id from public.pagos where id = p_pago_id)
  for update;

  select * into v_pago from public.pagos where id = p_pago_id for update;
  if not found then
    raise exception 'El pago no existe';
  end if;
  if v_pago.anulado_en is not null then
    raise exception 'Este pago ya está anulado';
  end if;

  if not v_pago.es_pase_diario and exists (
    select 1 from public.pagos g
    where g.socio_id = v_pago.socio_id and g.anulado_en is null
      and not g.es_pase_diario and g.fin > v_pago.fin
  ) then
    raise exception 'Primero anula el pago más reciente de este socio';
  end if;

  update public.pagos
  set anulado_por = (select auth.uid()),
      anulado_en = clock_timestamp(),
      motivo_anulacion = trim(p_motivo)
  where id = p_pago_id
  returning * into v_pago;

  if v_pago.plan_anterior_id is not null then
    update public.socios set plan_id = v_pago.plan_anterior_id
    where id = v_pago.socio_id and plan_id = v_pago.plan_id;
  end if;

  return v_pago;
end
$$;

-- ============================================================
-- 8. Permisos: se quita todo y se da solo lo necesario
-- ============================================================
alter table public.perfiles enable row level security;
alter table public.planes   enable row level security;
alter table public.socios   enable row level security;
alter table public.pagos    enable row level security;

revoke all on public.perfiles, public.planes, public.socios, public.pagos, public.socios_estado
  from public, anon, authenticated;

grant select on public.perfiles, public.planes, public.socios, public.pagos, public.socios_estado
  to authenticated;

grant insert (nombre, precio, duracion_meses, duracion_dias, es_pase_diario, activo)
  on public.planes to authenticated;
grant update (nombre, precio, duracion_meses, duracion_dias, activo)
  on public.planes to authenticated;

grant insert (nombre, celular, plan_id, vencimiento_inicial) on public.socios to authenticated;
grant update (nombre, celular, plan_id, vencimiento_inicial, activo) on public.socios to authenticated;

-- perfiles: nadie escribe desde la app; el rol se asigna administrando la base.
-- pagos: solo a través de registrar_pago y anular_pago.

create policy "personal ve perfiles" on public.perfiles
  for select to authenticated using ((select privado.mi_rol()) is not null);

create policy "personal ve planes" on public.planes
  for select to authenticated using ((select privado.mi_rol()) is not null);
create policy "duena crea planes" on public.planes
  for insert to authenticated with check ((select privado.mi_rol()) = 'duena');
create policy "duena edita planes" on public.planes
  for update to authenticated
  using ((select privado.mi_rol()) = 'duena')
  with check ((select privado.mi_rol()) = 'duena');

create policy "personal ve socios" on public.socios
  for select to authenticated using ((select privado.mi_rol()) is not null);
create policy "personal crea socios" on public.socios
  for insert to authenticated with check ((select privado.mi_rol()) is not null);
create policy "personal edita socios" on public.socios
  for update to authenticated
  using ((select privado.mi_rol()) is not null)
  with check ((select privado.mi_rol()) is not null);

create policy "personal ve pagos" on public.pagos
  for select to authenticated using ((select privado.mi_rol()) is not null);

revoke all on function privado.hoy(), privado.mi_rol(), privado.validar_socio()
  from public, anon, authenticated;
grant execute on function privado.hoy(), privado.mi_rol() to authenticated;

revoke all on function public.registrar_pago(uuid, bigint, text, uuid),
  public.anular_pago(uuid, text) from public, anon, authenticated;
grant execute on function public.registrar_pago(uuid, bigint, text, uuid),
  public.anular_pago(uuid, text) to authenticated;

-- ============================================================
-- 9. Planes iniciales (la dueña podrá cambiar los precios)
-- ============================================================
insert into public.planes (nombre, precio, duracion_meses, duracion_dias, es_pase_diario) values
  ('Mensual',     70,  1,    null, false),
  ('Trimestral',  180, 3,    null, false),
  ('Pase diario', 7,   null, 1,    true);
