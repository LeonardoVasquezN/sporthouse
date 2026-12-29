import { z } from "zod";
import { mensajeDeError } from "@/lib/errores";
import { supabase } from "@/lib/supabase/cliente";

export type EstadoPlan = { error?: string; listo?: boolean };

const esquema = z.object({
  id: z.coerce.number().int().positive(),
  precio: z
    .string()
    .trim()
    .transform((p) => p.replace(",", "."))
    .pipe(z.string().regex(/^\d{1,4}(\.\d{1,2})?$/, "Escribe un precio válido, por ejemplo 70 o 70.50"))
    .transform(Number)
    .refine((p) => p > 0, "El precio debe ser mayor que cero"),
});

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
