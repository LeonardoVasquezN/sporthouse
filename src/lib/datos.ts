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

/** Todos los socios, primero los que llevan más tiempo vencidos. */
export async function leerSocios(): Promise<Socio[]> {
  const socios: Socio[] = [];
  for (let desde = 0; ; desde += TANDA) {
    const tanda = revisar(
      await supabase()
        .from("socios_estado")
        .select("*")
        .order("vencimiento", { ascending: true, nullsFirst: false })
        .order("nombre")
        .order("id")
        .range(desde, desde + TANDA - 1),
      "los socios",
    ) as Socio[];
    socios.push(...tanda);
    if (tanda.length < TANDA) return socios;
  }
}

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
