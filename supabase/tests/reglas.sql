-- Pruebas de permisos y reglas. Todo ocurre en una transacción que se deshace:
-- no deja usuarios, socios ni pagos. Si algo falla, se detiene con un error "FALLA: ...".
begin;

create temp table resultado (n int generated always as identity, prueba text) on commit drop;
grant all on resultado to anon, authenticated;

create function pg_temp.ok(p_cond boolean, p_prueba text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'FALLA: %', p_prueba; end if;
  insert into resultado (prueba) values (p_prueba);
end $$;

-- Comprueba que una orden sea rechazada por el motivo esperado.
create function pg_temp.rechaza(p_sql text, p_motivo text, p_prueba text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm not ilike '%' || p_motivo || '%' then
      raise exception 'FALLA: % (rechazó por otro motivo: %)', p_prueba, sqlerrm;
    end if;
    insert into resultado (prueba) values (p_prueba);
    return;
  end;
  raise exception 'FALLA: % (se permitió)', p_prueba;
end $$;

create function pg_temp.entrar(p_id text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    case when p_id is null then '' else json_build_object('sub', p_id, 'role', 'authenticated')::text end, true);
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'duena@prueba.test'),
  ('00000000-0000-4000-8000-000000000002', 'recepcion@prueba.test'),
  ('00000000-0000-4000-8000-000000000003', 'sinperfil@prueba.test'),
  ('00000000-0000-4000-8000-000000000004', 'inactivo@prueba.test');
insert into public.perfiles (id, nombre, rol, activo) values
  ('00000000-0000-4000-8000-000000000001', 'Dueña P', 'duena', true),
  ('00000000-0000-4000-8000-000000000002', 'Recepción P', 'recepcion', true),
  ('00000000-0000-4000-8000-000000000004', 'Inactivo P', 'duena', false);

insert into public.socios (id, nombre, celular, plan_id, vencimiento_inicial)
select ('10000000-0000-4000-8000-00000000000' || d.n)::uuid, 'Prueba ' || d.n, '900999999',
       (select id from public.planes where nombre = 'Mensual'), privado.hoy() + d.dias
from (values (1, -12), (2, 0), (3, 3), (4, 4), (5, null), (6, 10)) as d (n, dias);

-- ---------- Sin sesión, sin perfil e inactivo ----------
set local role anon;
select pg_temp.rechaza('select * from public.socios', 'permission denied', 'Sin sesión no ve socios');
select pg_temp.rechaza('select * from public.pagos', 'permission denied', 'Sin sesión no ve pagos');
select pg_temp.rechaza('select * from public.socios_estado', 'permission denied', 'Sin sesión no ve la vista');
select pg_temp.rechaza('select public.registrar_pago(gen_random_uuid(), 1, ''yape'')', 'permission denied', 'Sin sesión no registra pagos');

set local role authenticated;
select pg_temp.entrar('00000000-0000-4000-8000-000000000003');
select pg_temp.ok((select count(*) from public.socios) + (select count(*) from public.planes)
  + (select count(*) from public.perfiles) + (select count(*) from public.socios_estado) = 0, 'Usuario sin perfil no ve nada');
select pg_temp.rechaza('select public.registrar_pago(gen_random_uuid(), 1, ''yape'')', 'No tienes permiso', 'Usuario sin perfil no registra pagos');
select pg_temp.entrar('00000000-0000-4000-8000-000000000004');
select pg_temp.ok((select count(*) from public.socios) = 0, 'Usuario inactivo no ve nada');

-- ---------- Recepción ----------
select pg_temp.entrar('00000000-0000-4000-8000-000000000002');
select pg_temp.rechaza('update public.perfiles set rol = ''duena''', 'permission denied', 'Recepción no cambia su rol');
select pg_temp.rechaza('insert into public.pagos (monto) values (1)', 'permission denied', 'Nadie inserta pagos directamente');
select pg_temp.rechaza('update public.pagos set monto = 1', 'permission denied', 'Nadie edita pagos');
select pg_temp.rechaza('delete from public.pagos', 'permission denied', 'Nadie borra pagos');
select pg_temp.rechaza('delete from public.socios', 'permission denied', 'Nadie borra socios');
select pg_temp.rechaza('insert into public.planes (nombre, precio, duracion_meses) values (''X'', 1, 1)', 'row-level security', 'Recepción no crea planes');
with c as (update public.planes set precio = 1 returning 1)
select pg_temp.ok((select count(*) from c) = 0, 'Recepción no cambia precios');
insert into public.socios (nombre, celular, plan_id)
  select 'Creado', '900999998', id from public.planes where nombre = 'Mensual';
select pg_temp.ok((select creado_por::text from public.socios where celular = '900999998')
  = '00000000-0000-4000-8000-000000000002', 'Recepción crea socios y queda registrado quién');
update public.socios set nombre = 'Editado' where celular = '900999998';
select pg_temp.ok((select nombre from public.socios where celular = '900999998') = 'Editado', 'Recepción edita socios');
select pg_temp.rechaza('update public.socios set vencimiento_inicial = ''2030-01-01'' where celular = ''900999998''', 'Solo la dueña', 'Recepción no regala días');
select pg_temp.rechaza('update public.socios set plan_id = (select id from public.planes where es_pase_diario) where celular = ''900999998''', 'pase diario', 'El pase diario no es plan habitual');

-- ---------- Estados por fecha ----------
select pg_temp.ok((select string_agg(estado, ',' order by id) from public.socios_estado where celular = '900999999')
  = 'vencido,vence_pronto,vence_pronto,al_dia,sin_pago,al_dia', 'Estados: -12, hoy, +3, +4 días, sin pago');

-- ---------- Renovación ----------
create temp table pago on commit drop as
  select 'vencido'::text as caso, (public.registrar_pago('20000000-0000-4000-8000-000000000001',
    (select id from public.planes where nombre = 'Mensual'), 'yape', '10000000-0000-4000-8000-000000000001')).*;
select pg_temp.ok((select inicio = privado.hoy() and fin = (privado.hoy() + interval '1 month')::date and monto = 70
  and fecha = privado.hoy() from pago), 'Vencido: empieza hoy, un mes, S/ 70 del plan');
insert into pago select 'al_dia', (public.registrar_pago('20000000-0000-4000-8000-000000000002',
    (select id from public.planes where nombre = 'Trimestral'), 'efectivo', '10000000-0000-4000-8000-000000000006')).*;
select pg_temp.ok((select inicio = privado.hoy() + 10 and fin = (privado.hoy() + 10 + interval '3 months')::date and monto = 180
  from pago where caso = 'al_dia'), 'Al día: se suma a su vencimiento');
select pg_temp.ok((select plan from public.socios_estado where id = '10000000-0000-4000-8000-000000000006') = 'Trimestral', 'El plan habitual pasa al plan pagado');
insert into pago select 'nuevo', (public.registrar_pago('20000000-0000-4000-8000-000000000003',
    (select id from public.planes where nombre = 'Mensual'), 'yape', '10000000-0000-4000-8000-000000000005')).*;
select pg_temp.ok((select inicio = privado.hoy() from pago where caso = 'nuevo'), 'Socio nuevo: empieza hoy');

-- ---------- Doble registro ----------
insert into pago select 'doble', (public.registrar_pago('20000000-0000-4000-8000-000000000001',
    (select id from public.planes where nombre = 'Mensual'), 'yape', '10000000-0000-4000-8000-000000000001')).*;
select pg_temp.ok((select count(*) from public.pagos where socio_id = '10000000-0000-4000-8000-000000000001') = 1
  and (select count(distinct id) from pago where caso in ('vencido', 'doble')) = 1, 'Doble toque: un solo pago');
select pg_temp.rechaza('select public.registrar_pago(''20000000-0000-4000-8000-000000000001'', (select id from public.planes where nombre = ''Trimestral''), ''yape'', ''10000000-0000-4000-8000-000000000001'')', 'ya se usó', 'La misma clave no sirve para otro cobro');

-- ---------- Pase diario y datos inválidos ----------
insert into pago select 'pase', (public.registrar_pago('20000000-0000-4000-8000-000000000004',
    (select id from public.planes where es_pase_diario), 'efectivo')).*;
select pg_temp.ok((select socio_id is null and monto = 7 and fin = privado.hoy() from pago where caso = 'pase'), 'Pase diario sin socio');
select public.registrar_pago('20000000-0000-4000-8000-000000000005',
    (select id from public.planes where es_pase_diario), 'efectivo', '10000000-0000-4000-8000-000000000002');
select pg_temp.ok((select vencimiento = privado.hoy() and plan = 'Mensual' from public.socios_estado
  where id = '10000000-0000-4000-8000-000000000002'), 'Pase diario no mueve el vencimiento');
select pg_temp.rechaza('select public.registrar_pago(gen_random_uuid(), (select id from public.planes where nombre = ''Mensual''), ''yape'')', 'Elige un socio', 'Mensual exige socio');
select pg_temp.rechaza('select public.registrar_pago(gen_random_uuid(), (select id from public.planes where nombre = ''Mensual''), ''plin'', ''10000000-0000-4000-8000-000000000001'')', 'yape o efectivo', 'Método inválido rechazado');

-- ---------- Anulación ----------
select pg_temp.rechaza('select public.anular_pago((select id from pago where caso = ''vencido''), ''Error de cobro'')', 'Solo la dueña', 'Recepción no anula');
select public.registrar_pago('20000000-0000-4000-8000-000000000006',
    (select id from public.planes where nombre = 'Mensual'), 'yape', '10000000-0000-4000-8000-000000000001');

select pg_temp.entrar('00000000-0000-4000-8000-000000000001');
select pg_temp.rechaza('update public.perfiles set rol = ''recepcion''', 'permission denied', 'La dueña tampoco cambia roles desde la app');
select pg_temp.rechaza('update public.pagos set monto = 1', 'permission denied', 'La dueña no edita pagos');
select pg_temp.rechaza('select public.anular_pago((select id from pago where caso = ''vencido''), ''Error de cobro'')', 'más reciente', 'No se anula un pago intermedio');
select pg_temp.rechaza('select public.anular_pago((select id from pago where caso = ''al_dia''), ''  '')', 'motivo', 'Anular exige motivo');
select public.anular_pago((select id from public.pagos where clave_unica = '20000000-0000-4000-8000-000000000006'), 'Cobro repetido');
select public.anular_pago((select id from pago where caso = 'vencido'), 'Error de cobro');
select pg_temp.ok((select vencimiento = privado.hoy() - 12 and estado = 'vencido' from public.socios_estado
  where id = '10000000-0000-4000-8000-000000000001'), 'Anulado: el vencimiento vuelve al anterior');
select public.anular_pago((select id from pago where caso = 'al_dia'), 'Plan equivocado');
select pg_temp.ok((select plan = 'Mensual' and vencimiento = privado.hoy() + 10 from public.socios_estado
  where id = '10000000-0000-4000-8000-000000000006'), 'Anulado: vuelve el plan anterior');
select pg_temp.ok((select anulado_por::text = '00000000-0000-4000-8000-000000000001' and anulado_en is not null
  and motivo_anulacion = 'Plan equivocado' from public.pagos where id = (select id from pago where caso = 'al_dia')), 'Queda quién, cuándo y por qué');
select pg_temp.rechaza('select public.anular_pago((select id from pago where caso = ''al_dia''), ''Otra vez'')', 'ya está anulado', 'No se anula dos veces');
select public.anular_pago((select id from pago where caso = 'pase'), 'No entró');
select pg_temp.ok((select sum(monto) from public.pagos where registrado_por = '00000000-0000-4000-8000-000000000002'
  and anulado_en is null) = 77, 'Caja: solo suma los pagos vigentes');

-- ---------- Dueña: planes y vencimiento ----------
update public.planes set precio = 80 where nombre = 'Mensual';
select pg_temp.ok((select precio from public.planes where nombre = 'Mensual') = 80
  and (select monto from public.pagos where id = (select id from pago where caso = 'nuevo')) = 70, 'La dueña cambia el precio y los pagos viejos no cambian');
update public.socios set vencimiento_inicial = privado.hoy() + 20 where id = '10000000-0000-4000-8000-000000000004';
select pg_temp.ok((select dias_restantes from public.socios_estado where id = '10000000-0000-4000-8000-000000000004') = 20, 'La dueña corrige el vencimiento inicial');

reset role;
select count(*) as pruebas_ok, string_agg(prueba, ' | ' order by n) as detalle from resultado;
rollback;
