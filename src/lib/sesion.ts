import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type Perfil = { id: string; nombre: string; rol: "duena" | "recepcion" };

// Perfil activo de quien está conectado, o null. Se consulta una vez por visita.
export const obtenerPerfil = cache(async (): Promise<Perfil | null> => {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;

  const { data: perfil, error } = await supabase
    .from("perfiles")
    .select("id, nombre, rol")
    .eq("id", data.claims.sub)
    .eq("activo", true)
    .maybeSingle();
  if (error) throw new Error("No se pudo leer el perfil", { cause: error });
  return perfil as Perfil | null;
});

// Toda página y acción privada empieza por aquí.
export async function requerirPerfil(): Promise<Perfil> {
  return (await obtenerPerfil()) ?? redirect("/login");
}

// Para acciones: si se cae la conexión devuelve null y el formulario no se pierde.
export async function perfilParaAccion(): Promise<Perfil | null> {
  let perfil: Perfil | null;
  try {
    perfil = await obtenerPerfil();
  } catch {
    return null;
  }
  return perfil ?? redirect("/login");
}
