-- DATOS INVENTADOS, solo para pruebas. Borrar antes de usar el sistema de verdad.
-- Requiere que ya exista al menos un perfil. Las fechas son relativas a hoy.
-- Todos los celulares de prueba empiezan con 9000000.
do $$
declare
  v_hoy     date := privado.hoy();
  v_usuario uuid := (select id from public.perfiles order by rol desc, creado_en limit 1);
  v_mensual bigint := (select id from public.planes where nombre = 'Mensual');
  v_trim    bigint := (select id from public.planes where nombre = 'Trimestral');
  v_pase    bigint := (select id from public.planes where nombre = 'Pase diario');
  v_socio   uuid;
  r         record;
begin
  if v_usuario is null then
    raise exception 'Primero crea un usuario con su perfil';
  end if;
  if exists (select 1 from public.socios where celular like '9000000%') then
    raise exception 'Los datos de prueba ya están cargados';
  end if;

  -- Socios migrados: solo tienen vencimiento inicial (días desde hoy).
  insert into public.socios (nombre, celular, plan_id, vencimiento_inicial)
  select d.nombre, d.celular, case when d.trim then v_trim else v_mensual end, v_hoy + d.dias
  from (values
    ('Milagros Torres', '900000002', false, -9),
    ('Jhon Castillo',   '900000003', false, -6),
    ('Valeria Ríos',    '900000004', true,  -4),
    ('Luis Alfaro',     '900000005', false, -2),
    ('Fiorella Vega',   '900000006', false, -1),
    ('Bruno Salas',     '900000007', false, 0),
    ('Camila Ortiz',    '900000008', false, 1),
    ('Renzo Gálvez',    '900000009', false, 3),
    ('Paola Núñez',     '900000010', false, 12)
  ) as d (nombre, celular, trim, dias);

  -- Socia nueva que todavía no paga.
  insert into public.socios (nombre, celular, plan_id) values ('Sofía Luján', '900000011', v_mensual);

  -- Carlos: tres pagos anteriores, vencido hace 12 días.
  insert into public.socios (nombre, celular, plan_id)
  values ('Carlos Mendoza', '900000001', v_mensual) returning id into v_socio;
  for r in select * from (values (3, 'yape'), (2, 'efectivo'), (1, 'yape')) as d (meses, metodo) loop
    insert into public.pagos (clave_unica, socio_id, plan_id, plan_anterior_id, es_pase_diario,
      monto, metodo, inicio, fin, fecha, pagado_en, registrado_por)
    select gen_random_uuid(), v_socio, v_mensual, v_mensual, false, 70, r.metodo,
      i, (v_hoy - 12 - make_interval(months => r.meses - 1))::date,
      i, (i + time '18:00') at time zone 'America/Lima', v_usuario
    from (select (v_hoy - 12 - make_interval(months => r.meses))::date as i) f;
  end loop;

  -- Pagos de hoy: total S/ 474, efectivo S/ 257, yape S/ 217.
  for r in select * from (values
    ('Rosa Medina',   '900000012', 'mensual',    'yape',     time '06:12'),
    ('Kevin Paredes', '900000013', 'trimestral', 'efectivo', time '07:05'),
    (null,            null,        'pase',       'efectivo', time '08:40'),
    ('Lucía Ramos',   '900000014', 'mensual',    'yape',     time '09:30'),
    ('Diego Salinas', '900000015', 'mensual',    'efectivo', time '12:15'),
    ('Andrea Quiroz', '900000016', 'mensual',    'yape',     time '16:50'),
    (null,            null,        'pase',       'yape',     time '17:20')
  ) as d (nombre, celular, tipo, metodo, hora) loop
    v_socio := null;
    if r.nombre is not null then
      insert into public.socios (nombre, celular, plan_id)
      values (r.nombre, r.celular, case r.tipo when 'trimestral' then v_trim else v_mensual end)
      returning id into v_socio;
    end if;
    insert into public.pagos (clave_unica, socio_id, plan_id, plan_anterior_id, es_pase_diario,
      monto, metodo, inicio, fin, fecha, pagado_en, registrado_por)
    select gen_random_uuid(), v_socio, p.id, case when not p.es_pase_diario then p.id end,
      p.es_pase_diario, p.precio, r.metodo, v_hoy,
      case when p.es_pase_diario then v_hoy
           else (v_hoy + make_interval(months => p.duracion_meses))::date end,
      v_hoy, (v_hoy + r.hora) at time zone 'America/Lima', v_usuario
    from public.planes p
    where p.id = case r.tipo when 'mensual' then v_mensual when 'trimestral' then v_trim else v_pase end;
  end loop;
end
$$;
