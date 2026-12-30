import { z } from "zod";
import { mensajeDeError } from "@/lib/errores";
import { normalizar } from "@/lib/formato";
import { leerPlanes } from "@/lib/datos";
import { supabase } from "@/lib/supabase/cliente";

export type EstadoPlan = { error?: string; listo?: boolean };

const precio = z
  .string()
  .trim()
  .transform((p) => p.replace(",", "."))
  .pipe(z.string().regex(/^\d{1,4}(\.\d{1,2})?$/, "Escribe un precio válido, por ejemplo 70 o 70.50"))
  .transform(Number)
  .refine((p) => p > 0, "El precio debe ser mayor que cero");

const esquema = z.object({ id: z.coerce.number().int().positive(), precio });

export async function guardarPlan(_: EstadoPlan, datos: FormData): Promise<EstadoPlan> {
  const r = esquema.safeParse({ id: datos.get("id"), precio: datos.get("precio") ?? "" });
  if (!r.success) return { error: r.error.issues[0].message };

  const { error } = await supabase()
    .from("planes")
    .update({ precio: r.data.precio, activo: datos.get("activo") === "on" })
    .eq("id", r.data.id)
    .select("id")
    .single();
  if (error) return { error: mensajeDeError(error, "No se pudo guardar. Revisa tu internet y vuelve a intentar.") };
  return { listo: true };
}

export type Unidad = "meses" | "dias";
// Un plan de 1 día terminaría mañana; para venir solo hoy está el pase diario.
export const LIMITES: Record<Unidad, { minimo: number; maximo: number }> = {
  meses: { minimo: 1, maximo: 24 },
  dias: { minimo: 2, maximo: 365 },
};

export type EstadoNuevoPlan = {
  error?: string;
  /** Pantalla que sigue. */
  ir?: string;
  campos?: Partial<Record<"nombre" | "precio" | "cantidad", string[]>>;
};

const esquemaNuevo = z
  .object({
    nombre: z.string().trim().min(2, "Escribe el nombre").max(30, "El nombre es muy largo").transform((n) => n.replace(/\s+/g, " ")),
    precio,
    cantidad: z.string().trim().regex(/^\d{1,3}$/, "Escribe cuánto dura, en números").transform(Number),
    unidad: z.enum(["meses", "dias"]),
  })
  .superRefine(({ cantidad, unidad }, ctx) => {
    const { minimo, maximo } = LIMITES[unidad];
    if (cantidad >= minimo && cantidad <= maximo) return;
    const message =
      unidad === "meses"
        ? `Debe durar entre ${minimo} y ${maximo} meses`
        : `Debe durar entre ${minimo} y ${maximo} días. Para un solo día usa el pase diario`;
    ctx.addIssue({ code: "custom", path: ["cantidad"], message });
  });

export async function crearPlan(_: EstadoNuevoPlan, datos: FormData): Promise<EstadoNuevoPlan> {
  const r = esquemaNuevo.safeParse({
    nombre: datos.get("nombre") ?? "",
    precio: datos.get("precio") ?? "",
    cantidad: datos.get("cantidad") ?? "",
    unidad: datos.get("unidad"),
  });
  if (!r.success) return { campos: z.flattenError(r.error).fieldErrors };
  const { nombre, precio: monto, cantidad, unidad } = r.data;

  const fallo = "No se pudo guardar. Revisa tu internet y vuelve a intentar.";
  const repetido = { campos: { nombre: ["Ya existe un plan con ese nombre"] } };
  try {
    // La base distingue mayúsculas y tildes; para quien cobra es el mismo plan.
    if ((await leerPlanes()).some((p) => normalizar(p.nombre) === normalizar(nombre))) return repetido;
  } catch {
    return { error: fallo };
  }

  const { error } = await supabase()
    .from("planes")
    .insert({ nombre, precio: monto, [unidad === "meses" ? "duracion_meses" : "duracion_dias"]: cantidad });
  if (error?.code === "23505") return repetido;
  if (error) return { error: mensajeDeError(error, fallo) };
  return { ir: "/planes" };
}
