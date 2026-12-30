import { supabase } from "@/lib/supabase/cliente";
import type { Pago, Plan, Socio } from "@/lib/tipos";

const CAMPOS_PAGO =
  "id, socio_id, es_pase_diario, monto, metodo, inicio, fin, fecha, pagado_en, anulado_en, motivo_anulacion, " +
  "socio:socios(nombre), plan:planes!pagos_plan_id_fkey(nombre), " +
  "registro:perfiles!pagos_registrado_por_fkey(nombre), anulo:perfiles!pagos_anulado_por_fkey(nombre)";

const TANDA = 1000; // Supabase entrega como máximo 1000 filas por consulta.

function revisar<T>(r: { data: T; error: unknown }, que: string): NonNullable<T> {
  if (r.error || r.data == null) throw new Error(`No se pudo leer ${que}`, { cause: r.error });
  return r.data;
}

/** Junta todas las tandas de una consulta con orden fijo. */
async function leerTodo<T>(
  tanda: (desde: number, hasta: number) => PromiseLike<{ data: unknown; error: unknown }>,
  que: string,
): Promise<T[]> {
  const filas: T[] = [];
  for (let desde = 0; ; desde += TANDA) {
    const nuevas = revisar(await tanda(desde, desde + TANDA - 1), que) as T[];
    filas.push(...nuevas);
    if (nuevas.length < TANDA) return filas;
  }
}

/** Todos los socios, primero los que llevan más tiempo vencidos. */
export const leerSocios = () =>
  leerTodo<Socio>(
    (desde, hasta) =>
      supabase()
        .from("socios_estado")
        .select("*")
        .order("vencimiento", { ascending: true, nullsFirst: false })
        .order("nombre")
        .order("id")
        .range(desde, hasta),
    "los socios",
  );

export async function leerPorCobrar() {
  const activos = (await leerSocios()).filter((s) => s.activo);
  return {
    vencidos: activos.filter((s) => s.estado === "vencido"),
    pronto: activos.filter((s) => s.estado === "vence_pronto"),
  };
}

export async function leerSocio(id: string): Promise<Socio | null> {
  const { data, error } = await supabase().from("socios_estado").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("No se pudo leer el socio", { cause: error });
  return data as Socio | null;
}

export async function leerPagosDeSocio(id: string, cuantos = 6): Promise<Pago[]> {
  return revisar(
    await supabase()
      .from("pagos")
      .select(CAMPOS_PAGO)
      .eq("socio_id", id)
      .order("pagado_en", { ascending: false })
      .limit(cuantos),
    "los pagos",
  ) as unknown as Pago[];
}

export async function leerPagosDelDia(fecha: string) {
  const pagos = revisar(
    await supabase()
      .from("pagos")
      .select(CAMPOS_PAGO)
      .eq("fecha", fecha)
      .order("pagado_en", { ascending: false }),
    "la caja",
  ) as unknown as Pago[];
  return {
    vigentes: pagos.filter((p) => !p.anulado_en),
    anulados: pagos.filter((p) => p.anulado_en),
  };
}

export type Cobro = Pick<Pago, "fecha" | "monto" | "metodo">;

/** Lo que entró entre dos días, sin los anulados. */
export const leerCobros = (desdeDia: string, hastaDia: string) =>
  leerTodo<Cobro>(
    (desde, hasta) =>
      supabase()
        .from("pagos")
        .select("fecha, monto, metodo")
        .gte("fecha", desdeDia)
        .lte("fecha", hastaDia)
        .is("anulado_en", null)
        .order("pagado_en")
        .order("id")
        .range(desde, hasta),
    "los pagos del mes",
  );

/** Todos los pagos, también los anulados, del más antiguo al más nuevo. */
export const leerTodosLosPagos = () =>
  leerTodo<Pago>(
    (desde, hasta) =>
      supabase().from("pagos").select(CAMPOS_PAGO).order("pagado_en").order("id").range(desde, hasta),
    "los pagos",
  );

/** Los pagos entre dos días, también los anulados. */
export const leerPagosEntre = (desdeDia: string, hastaDia: string) =>
  leerTodo<Pago>(
    (desde, hasta) =>
      supabase()
        .from("pagos")
        .select(CAMPOS_PAGO)
        .gte("fecha", desdeDia)
        .lte("fecha", hastaDia)
        .order("pagado_en")
        .order("id")
        .range(desde, hasta),
    "los pagos",
  );

export async function leerPlanes(): Promise<Plan[]> {
  return revisar(await supabase().from("planes").select("*").order("id"), "los planes") as Plan[];
}

export async function contarVencidos() {
  const { count, error } = await supabase()
    .from("socios_estado")
    .select("id", { count: "exact", head: true })
    .eq("estado", "vencido")
    .eq("activo", true);
  if (error) throw new Error("No se pudo contar los vencidos", { cause: error });
  return count ?? 0;
}
