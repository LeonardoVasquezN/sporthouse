import { z } from "zod";
import { mensajeDeError } from "@/lib/errores";
import { esFecha, hoyLima, sumarPeriodo } from "@/lib/formato";
import { rutaFicha } from "@/lib/rutas";
import { supabase } from "@/lib/supabase/cliente";

export type EstadoSocio = {
  error?: string;
  /** Pantalla que sigue. */
  ir?: string;
  campos?: Partial<Record<"nombre" | "celular" | "plan" | "vencimiento", string[]>>;
  /** Hay otro socio con ese celular: se pide confirmar. */
  repetido?: { celular: string; aviso: string };
};

const esquema = z.object({
  nombre: z.string().trim().min(2, "Escribe el nombre").max(80, "El nombre es muy largo").transform((n) => n.replace(/\s+/g, " ")),
  celular: z
    .string()
    .transform((c) => c.replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, ""))
    .pipe(z.string().regex(/^9\d{8}$/, "Debe tener 9 dígitos y empezar con 9")),
  plan: z.coerce.number("Elige un plan").int().positive("Elige un plan"),
  vencimiento: z
    .string()
    .transform((v) => v || null)
    .refine((v) => v === null || (esFecha(v) && v >= "2015-01-01"), "La fecha no es válida")
    .refine((v) => v === null || v <= sumarPeriodo(hoyLima(), 24, 0), "La fecha está muy lejos. Revisa el año"),
});

export async function guardarSocio(
  id: string | null,
  _: EstadoSocio,
  datos: FormData,
): Promise<EstadoSocio> {
  const r = esquema.safeParse({
    nombre: datos.get("nombre") ?? "",
    celular: datos.get("celular") ?? "",
    plan: datos.get("plan") ?? undefined,
    vencimiento: datos.get("vencimiento") ?? "",
  });
  if (!r.success) return { campos: z.flattenError(r.error).fieldErrors };
  const { nombre, celular, plan, vencimiento } = r.data;

  if (datos.get("confirmado") !== celular) {
    let consulta = supabase().from("socios").select("nombre").eq("celular", celular).limit(1);
    if (id) consulta = consulta.neq("id", id);
    const { data, error } = await consulta;
    if (error) return { error: "No se pudo guardar. Revisa tu internet y vuelve a intentar." };
    if (data.length > 0) {
      const aviso = `${data[0].nombre} ya usa ese celular. Si está bien, guarda otra vez.`;
      return { repetido: { celular, aviso } };
    }
  }

  const fila: Record<string, unknown> = { nombre, celular, plan_id: plan };
  // Al editar, el campo solo le sale a la dueña; la base también lo exige.
  if (id === null || datos.has("vencimiento")) fila.vencimiento_inicial = vencimiento;
  if (id !== null) fila.activo = datos.get("activo") === "on";

  const { data, error } = await (id === null
    ? supabase().from("socios").insert(fila)
    : supabase().from("socios").update(fila).eq("id", id)
  )
    .select("id")
    .single();
  if (error) return { error: mensajeDeError(error, "No se pudo guardar. Revisa tu internet y vuelve a intentar.") };

  return { ir: id === null && !vencimiento ? `/pagos/nuevo?socio=${data.id}` : rutaFicha(data.id) };
}
