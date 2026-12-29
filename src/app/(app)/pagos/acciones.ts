import { z } from "zod";
import { mensajeDeError } from "@/lib/errores";
import { rutaFicha } from "@/lib/rutas";
import { supabase } from "@/lib/supabase/cliente";

export type EstadoAccion = { error?: string; listo?: boolean; /** Pantalla que sigue. */ ir?: string };

const esquemaPago = z.object({
  clave: z.uuid(),
  plan: z.coerce.number().int().positive(),
  metodo: z.enum(["yape", "efectivo"]),
  socio: z.uuid().nullable(),
});

// El monto no viaja desde aquí: lo pone la base según el plan.
export async function registrarPago(_: EstadoAccion, datos: FormData): Promise<EstadoAccion> {
  const r = esquemaPago.safeParse({
    clave: datos.get("clave"),
    plan: datos.get("plan"),
    metodo: datos.get("metodo"),
    socio: datos.get("socio") || null,
  });
  if (!r.success) return { error: "Elige qué paga y cómo paga." };

  const { data, error } = await supabase()
    .rpc("registrar_pago", {
      p_clave: r.data.clave,
      p_plan_id: r.data.plan,
      p_metodo: r.data.metodo,
      p_socio_id: r.data.socio,
    })
    .single<{ id: string }>();
  if (error) {
    return {
      error: mensajeDeError(
        error,
        "No sabemos si el pago se guardó. Toca Registrar otra vez: no se cobrará doble.",
      ),
    };
  }

  return { ir: r.data.socio ? `${rutaFicha(r.data.socio)}&pago=${data.id}` : `/caja?pago=${data.id}` };
}

export async function anularPago(_: EstadoAccion, datos: FormData): Promise<EstadoAccion> {
  const r = z
    .object({ id: z.uuid(), motivo: z.string().trim().min(3, "Escribe el motivo de la anulación.").max(200) })
    .safeParse({ id: datos.get("id"), motivo: datos.get("motivo") });
  if (!r.success) return { error: r.error.issues[0].message };

  const { error } = await supabase().rpc("anular_pago", { p_pago_id: r.data.id, p_motivo: r.data.motivo });
  if (error) return { error: mensajeDeError(error, "No se pudo anular. Revisa tu internet y vuelve a intentar.") };

  return { listo: true };
}
